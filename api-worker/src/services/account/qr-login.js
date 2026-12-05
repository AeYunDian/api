// qr-login.js —— 扫码登录的数据层与工具函数。
//
// 流程：桌面 create → 手机扫码 scan（绑定 scanToken）→ 手机 confirm（选私人/公共设备）
//        → 桌面 poll（条件 DELETE 票据 + 签发 Cookie）。
// 安全前提：
//   - ticket 只出现在二维码里（URL fragment），库里只存 sha256；
//   - pollToken 只在 create 响应里出现，二维码里没有，因此截图/旁观者无法轮询；
//   - scanToken 第一次 scan 时绑定，第二台手机无法顶掉第一台。

import qr from "qr-image";
import { serialize } from "cookie";

import { signAccessToken } from "./auth/jwt.js";
import { storeRefreshToken } from "./auth/tokens.js";
import { getKv } from "./auth/kv.js";
import { generateToken } from "../../shared/utils.js";
import {
  QR_POLL_INTERVAL,
  QR_TICKET_CLEANUP_GRACE,
  QR_TICKET_MAX_UA,
  QR_TICKET_TTL,
  REFRESH_TOKEN_TTL,
  REFRESH_TOKEN_TTL_PUBLIC,
} from "./config.js";

// 确认页固定挂在账号中心同域下（与 login.html 同级），产物由 SDK 构建同步。
const ONLINE_BASE = "https://online.undz.cn";
const QR_PAGE_PATH = "/lib/ay-account/qr";
// 不带 .html ，因为HTML属于静态资源，如果访问 /lib/ay-account/qr.html env.ASSETS.fetch() 会返回重定向到 /lib/ay-account/qr，减少一次重定向

const TICKET_COLUMNS = `ticket_hash, poll_token_hash, scan_token_hash, status, user_sub,
  scope, client_hint, ua_hint, created_at, scanned_at, confirmed_at, expires_at`;

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

/** 密码学随机 hex（默认 16 字节 = 32 字符） */
export function randomHex(bytes = 16) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  let out = "";
  for (const b of buf) out += b.toString(16).padStart(2, "0");
  return out;
}

/** sha256(utf8) 的 hex，用于票据落库 */
export async function sha256Hex(value) {
  const data = new TextEncoder().encode(String(value || ""));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** 去掉控制字符与尖括号，避免确认页展示时出现奇怪内容 */
function sanitizeHint(value, max = 64) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f<>"']/g, "")
    .trim()
    .slice(0, max);
}

/**
 * 展示给手机用户的「哪个站点在请求登录」。
 * Origin 由浏览器写入，服务端无法伪造；不在白名单里时退回前端给的 hint（仅展示用）。
 */
export function resolveClientHint(request, hint) {
  const origin = request.headers.get("Origin") || "";
  if (origin && origin !== "null") {
    try {
      const host = new URL(origin).hostname;
      if (host) return sanitizeHint(host);
    } catch {
      /* Origin 非法，落到 hint */
    }
  }
  return sanitizeHint(hint) || "unknown";
}

// ---------- 二维码 ----------

async function streamToBytes(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
  }
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0));
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

/** Workers 没有 Buffer：手写 base64，避免 btoa(String.fromCharCode(...)) 爆栈 */
export function bytesToBase64(bytes) {
  const TABLE =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    out += TABLE[b0 >> 2];
    out += TABLE[((b0 & 3) << 4) | (((b1 ?? 0) >> 4) & 15)];
    out += b1 === undefined ? "=" : TABLE[((b1 & 15) << 2) | (((b2 ?? 0) >> 6) & 3)];
    out += b2 === undefined ? "=" : TABLE[b2 & 63];
  }
  return out;
}

/**
 * 生成二维码 data URL。
 * 不反色、纠错级别 M：深色主题下仍是白底黑块，扫码器兼容性最好。
 */
export async function renderQrImage(url) {
  const svg = qr.image(url, { type: "svg", ec_level: "M", margin: 1 });
  const bytes = await streamToBytes(svg);
  return `data:image/svg+xml;base64,${bytesToBase64(bytes)}`;
}

// ---------- 票据 ----------

export async function createQrTicket(env, { request, appId, hint }) {
  const ticket = randomHex(16);
  const pollToken = randomHex(32);
  const now = nowSeconds();
  const expiresAt = now + QR_TICKET_TTL;
  const createdAt = now;

  await env.db
    .prepare(
      `INSERT INTO qr_login_tickets
        (ticket_hash, poll_token_hash, scan_token_hash, status, user_sub, scope,
         client_hint, app_id, ua_hint, created_at, scanned_at, confirmed_at, expires_at)
       VALUES (?, ?, NULL, 'pending', NULL, 'trusted', ?, ?, ?, ?, NULL, NULL, ?)`,
    )
    .bind(
      await sha256Hex(ticket),
      await sha256Hex(pollToken),
      resolveClientHint(request, hint),
      sanitizeHint(appId, 64) || "unknown",
      String(request.headers.get("User-Agent") || "").slice(0, QR_TICKET_MAX_UA),
      createdAt,
      expiresAt,
    )
    .run();

  const qrUrl = `${ONLINE_BASE}${QR_PAGE_PATH}#t=${ticket}`;
  const qrImage = await renderQrImage(qrUrl);

  return {
    ticket,
    pollToken,
    qrUrl,
    qrImage,
    expiresAt,
    expiresIn: QR_TICKET_TTL,
    pollInterval: QR_POLL_INTERVAL,
  };
}

async function loadTicketRow(db, ticketHash) {
  return await db
    .prepare(`SELECT ${TICKET_COLUMNS} FROM qr_login_tickets WHERE ticket_hash = ?`)
    .bind(ticketHash)
    .first();
}

/**
 * 手机打开确认页时调用：首次扫码绑定 scanToken，同机重开幂等，换机返回 scanned。
 */
export async function scanQrTicket(db, ticket, scanToken) {
  if (!ticket || typeof ticket !== "string") return { kind: "invalid" };
  const ticketHash = await sha256Hex(ticket);
  const row = await loadTicketRow(db, ticketHash);
  if (!row) return { kind: "invalid" };

  const now = nowSeconds();
  if (row.expires_at <= now) return { kind: "expired" };
  if (row.status === "canceled") return { kind: "canceled" };
  // 带上 row：路由读取 client_hint / scope 时不会拿到 undefined（缺了会 500）
  if (row.status === "confirmed") return { kind: "confirmed", row };

  const provided = scanToken ? await sha256Hex(scanToken) : "";
  if (row.scan_token_hash) {
    return provided === row.scan_token_hash
      ? { kind: "ok", row, scanToken }
      : { kind: "scanned" };
  }

  const nextToken = scanToken || randomHex(32);
  const nextHash = provided || (await sha256Hex(nextToken));
  const res = await db
    .prepare(
      `UPDATE qr_login_tickets
          SET status = 'scanned', scanned_at = ?, scan_token_hash = ?
        WHERE ticket_hash = ?
          AND scan_token_hash IS NULL
          AND status IN ('pending', 'scanned')
          AND expires_at > ?`,
    )
    .bind(now, nextHash, ticketHash, now)
    .run();

  if ((res.meta?.changes || 0) === 1) {
    return {
      kind: "ok",
      row: { ...row, status: "scanned", scanned_at: now },
      scanToken: nextToken,
    };
  }

  // 并发：另一台设备刚刚绑定
  const again = await loadTicketRow(db, ticketHash);
  if (!again) return { kind: "invalid" };
  if (provided && provided === again.scan_token_hash) {
    return { kind: "ok", row: again, scanToken };
  }
  if (again.status === "canceled") return { kind: "canceled" };
  if (again.expires_at <= nowSeconds()) return { kind: "expired" };
  return { kind: "scanned" };
}

/**
 * 手机确认 / 取消。scanToken 必须与首次扫码时绑定的一致。
 * scope 只接受 trusted | public，其他值一律按 public（宁短勿长）。
 */
export async function confirmQrTicket(
  db,
  { ticket, scanToken, action, scope, userId },
) {
  if (!ticket || typeof ticket !== "string") return { kind: "invalid" };
  const ticketHash = await sha256Hex(ticket);
  const row = await loadTicketRow(db, ticketHash);
  if (!row) return { kind: "invalid" };

  const now = nowSeconds();
  if (row.expires_at <= now) return { kind: "expired" };
  if (row.status === "canceled") return { kind: "canceled" };
  // 带上 row：路由读取 client_hint / scope 时不会拿到 undefined（缺了会 500）
  if (row.status === "confirmed") return { kind: "confirmed", row };

  const scanHash = scanToken ? await sha256Hex(scanToken) : "";
  if (!row.scan_token_hash || scanHash !== row.scan_token_hash) {
    return { kind: "scanned" };
  }

  if (action === "cancel") {
    await db
      .prepare(
        `UPDATE qr_login_tickets
            SET status = 'canceled'
          WHERE ticket_hash = ? AND status IN ('pending', 'scanned')`,
      )
      .bind(ticketHash)
      .run();
    return { kind: "canceled", row };
  }

  const normalizedScope = scope === "public" ? "public" : "trusted";
  const res = await db
    .prepare(
      `UPDATE qr_login_tickets
          SET status = 'confirmed', user_sub = ?, scope = ?, confirmed_at = ?
        WHERE ticket_hash = ? AND status IN ('pending', 'scanned')`,
    )
    .bind(userId, normalizedScope, now, ticketHash)
    .run();

  if ((res.meta?.changes || 0) === 1) {
    return {
      kind: "ok",
      row: { ...row, status: "confirmed", user_sub: userId, scope: normalizedScope },
    };
  }

  const again = await loadTicketRow(db, ticketHash);
  if (!again) return { kind: "invalid" };
  if (again.status === "canceled") return { kind: "canceled" };
  return { kind: "scanned" };
}

/**
 * 桌面轮询。confirmed 时用条件 DELETE 抢占（唯一胜负判定），抢到才签发 Cookie。
 * 返回 { kind: pending|scanned|confirmed|invalid|expired|canceled, row? }
 */
export async function pollQrTicket(db, ticket, pollToken) {
  if (!ticket || !pollToken) return { kind: "invalid" };
  const ticketHash = await sha256Hex(ticket);
  const pollHash = await sha256Hex(pollToken);
  const row = await loadTicketRow(db, ticketHash);
  if (!row) return { kind: "invalid" };
  if (row.poll_token_hash !== pollHash) return { kind: "invalid" };

  const now = nowSeconds();
  if (row.expires_at <= now) return { kind: "expired" };
  if (row.status === "canceled") return { kind: "canceled" };
  if (row.status !== "confirmed") {
    return { kind: row.status === "scanned" ? "scanned" : "pending", row };
  }

  const res = await db
    .prepare(
      `DELETE FROM qr_login_tickets
        WHERE ticket_hash = ?
          AND poll_token_hash = ?
          AND status = 'confirmed'
          AND expires_at > ?`,
    )
    .bind(ticketHash, pollHash, now)
    .run();

  if ((res.meta?.changes || 0) !== 1) return { kind: "invalid" };
  return { kind: "confirmed", row };
}

/** 桌面取消：confirmed 之后不回滚，交给上层的 no-op 分支处理 */
export async function cancelQrTicket(db, ticket, pollToken) {
  if (!ticket || !pollToken) return { kind: "invalid" };
  const ticketHash = await sha256Hex(ticket);
  const pollHash = await sha256Hex(pollToken);
  const row = await loadTicketRow(db, ticketHash);
  if (!row || row.poll_token_hash !== pollHash) return { kind: "invalid" };

  const now = nowSeconds();
  if (row.expires_at <= now) return { kind: "expired" };
  if (row.status === "canceled") return { kind: "canceled" };
  // 带上 row：路由读取 client_hint / scope 时不会拿到 undefined（缺了会 500）
  if (row.status === "confirmed") return { kind: "confirmed", row };

  const res = await db
    .prepare(
      `UPDATE qr_login_tickets
          SET status = 'canceled'
        WHERE ticket_hash = ? AND status IN ('pending', 'scanned')`,
    )
    .bind(ticketHash)
    .run();
  return { kind: (res.meta?.changes || 0) === 1 ? "canceled" : "invalid" };
}

// ---------- 会话签发 ----------

/**
 * 按票据 scope 签发会话：公共设备的 refresh 有效期取普通的一半。
 * 返回原始 Set-Cookie 字符串数组，路由层用 Headers.append 输出。
 */
export async function issueSession(env, user, scope) {
  const ttl = scope === "public" ? REFRESH_TOKEN_TTL_PUBLIC : REFRESH_TOKEN_TTL;
  const accessToken = await signAccessToken(
    {
      sub: user.sub,
      username: user.username,
      email: user.email,
      gender: user.gender,
      avatar: user.avatar,
      description: user.description,
      created_at: user.created_at,
      via: "qr",
    },
    env.JWT_KEY,
  );
  const refreshToken = generateToken();
  await storeRefreshToken(getKv(), refreshToken, user.sub, ttl);

  const cookieOptions = {
    domain: ".undz.cn",
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    maxAge: ttl,
  };

  return {
    ttl,
    cookies: [
      serialize("access_token", accessToken, cookieOptions),
      serialize("refresh_token", refreshToken, cookieOptions),
    ],
  };
}

/** 定时任务：清掉过期超过宽限期的票据（消费成功的票据在 poll 里就已删除） */
export async function cleanExpiredQrTickets(db) {
  const cutoff = nowSeconds() - QR_TICKET_CLEANUP_GRACE;
  await db
    .prepare("DELETE FROM qr_login_tickets WHERE expires_at < ?")
    .bind(cutoff)
    .run();
}
