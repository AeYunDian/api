// routes/account-qr.js —— 扫码登录：/api/ayonline/qr/*
//
// 端点（全部 POST，参数只走 JSON body）：
//   create   桌面创建票据（返回二维码 data URL 与 pollToken）
//   scan     手机打开确认页时调用，首次扫码绑定 scanToken
//   poll     桌面轮询；confirmed 时消费票据并签发 Cookie
//   confirm  手机确认/取消（需要登录态 Cookie）
//   cancel   桌面取消（关闭弹窗、刷新二维码）
//
// 闸门（X-App-Id + X-SDK-VER）由 routes/account-api.js 统一把关，这里只做业务。

import { jsonResponse } from "../http.js";
import { checkAuth } from "../auth/jwt.js";
import { TAG_LOGGEDIN, TAG_BANNED, ALLOWED_ORIGINS } from "../config.js";
import { ERROR_CODES, errorPayload } from "../../../shared/error-codes.js";
import {
  cancelQrTicket,
  confirmQrTicket,
  createQrTicket,
  issueSession,
  pollQrTicket,
  scanQrTicket,
} from "../qr-login.js";

const QR_PREFIX = "/api/ayonline/qr/";

function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}

async function rateLimited(env, binding, key) {
  const limiter = env[binding];
  if (!limiter) return false; // 本地 wrangler dev 没有 binding
  try {
    const { success } = await limiter.limit({ key });
    return !success;
  } catch (err) {
    if (env.DEBUG) console.warn("[qr] limiter error:", err && err.message);
    return false;
  }
}

function qrError(cors, code, status) {
  return jsonResponse({ action: "qr", ...errorPayload(code) }, status, cors);
}

function tooMany(cors) {
  return jsonResponse(
    { action: "qr", ...errorPayload(ERROR_CODES.QR_RATE_LIMITED) },
    429,
    { ...cors, "Retry-After": "10" },
  );
}

/** Origin 存在且不在白名单时拒绝（SameSite=Lax 已挡一层，这里是第二层） */
function originRejected(request) {
  const origin = request.headers.get("Origin");
  if (!origin || origin === "null") return false; // 允许空 Origin（脚本/部分内嵌浏览器）
  return !ALLOWED_ORIGINS.includes(origin) && origin !== "https://online.undz.cn";
}

async function readJson(request) {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? body : {};
}

export async function handleQrRoutes({ request, env, path, method, cors }) {
  if (!path.startsWith(QR_PREFIX)) return null;
  if (method !== "POST") {
    return jsonResponse(
      { action: "qr", ...errorPayload(ERROR_CODES.INVALID_ACTION) },
      405,
      cors,
    );
  }

  const body = await readJson(request);
  const ticket = typeof body.ticket === "string" ? body.ticket.trim() : "";
  const pollToken =
    typeof body.pollToken === "string" ? body.pollToken.trim() : "";
  const scanToken =
    typeof body.scanToken === "string" ? body.scanToken.trim() : "";

  // ---------- create ----------
  if (path === `${QR_PREFIX}create`) {
    if (await rateLimited(env, "qr_limiter", `qr:create:${clientIp(request)}`)) {
      return tooMany(cors);
    }
    const appId = request.headers.get("X-App-Id") || "unknown";
    const data = await createQrTicket(env, {
      request,
      appId,
      hint: typeof body.hint === "string" ? body.hint : "",
    });
    return jsonResponse({ action: "qr", success: true, ...data }, 200, cors);
  }

  // ---------- scan ----------
  if (path === `${QR_PREFIX}scan`) {
    if (await rateLimited(env, "qr_limiter", `qr:scan:${clientIp(request)}`)) {
      return tooMany(cors);
    }
    const res = await scanQrTicket(env.db, ticket, scanToken);
    if (res.kind === "invalid") {
      return qrError(cors, ERROR_CODES.QR_TICKET_INVALID, 400);
    }
    if (res.kind === "expired") {
      return qrError(cors, ERROR_CODES.QR_TICKET_EXPIRED, 410);
    }
    if (res.kind === "canceled") {
      return qrError(cors, ERROR_CODES.QR_CANCELED, 403);
    }
    if (res.kind === "scanned") {
      return qrError(cors, ERROR_CODES.QR_ALREADY_SCANNED, 409);
    }
    if (res.kind === "confirmed") {
      return jsonResponse(
        {
          action: "qr",
          valid: true,
          status: "confirmed",
          clientHint: res.row.client_hint,
          expiresIn: 0,
        },
        200,
        cors,
      );
    }
    const now = Math.floor(Date.now() / 1000);
    return jsonResponse(
      {
        action: "qr",
        valid: true,
        status: "scanned",
        clientHint: res.row.client_hint,
        expiresIn: Math.max(0, res.row.expires_at - now),
        scanToken: res.scanToken,
      },
      200,
      cors,
    );
  }

  // ---------- poll ----------
  if (path === `${QR_PREFIX}poll`) {
    const shortTicket = ticket.slice(0, 8);
    if (
      await rateLimited(
        env,
        "qr_poll_limiter",
        `qr:poll:${clientIp(request)}:${shortTicket}`,
      )
    ) {
      return tooMany(cors);
    }

    const res = await pollQrTicket(env.db, ticket, pollToken);
    if (res.kind === "invalid") {
      return qrError(cors, ERROR_CODES.QR_TICKET_INVALID, 400);
    }
    if (res.kind === "expired") {
      return qrError(cors, ERROR_CODES.QR_TICKET_EXPIRED, 410);
    }
    if (res.kind === "canceled") {
      return qrError(cors, ERROR_CODES.QR_CANCELED, 403);
    }
    if (res.kind === "pending" || res.kind === "scanned") {
      return jsonResponse({ action: "qr", status: res.kind }, 200, cors);
    }

    // confirmed：票据行已在 pollQrTicket 里被条件 DELETE 抢占
    const user = await env.db
      .prepare(
        `SELECT sub, username, email, gender, avatar, description, banned, ban_reason, created_at
           FROM online_users WHERE sub = ?`,
      )
      .bind(res.row.user_sub)
      .first();

    if (!user) {
      return qrError(cors, ERROR_CODES.USER_NOT_FOUND, 401);
    }
    if (user.banned === 1) {
      return jsonResponse(
        {
          action: "qr",
          ...errorPayload(ERROR_CODES.ACCOUNT_BANNED),
          ban_reason: user.ban_reason || "",
        },
        403,
        cors,
      );
    }

    const scope = res.row.scope === "public" ? "public" : "trusted";
    const session = await issueSession(env, user, scope);

    const headers = new Headers(cors);
    headers.set("Content-Type", "application/json");
    for (const cookie of session.cookies) {
      headers.append("Set-Cookie", cookie);
    }

    return new Response(
      JSON.stringify({
        action: "qr",
        status: "confirmed",
        scope,
        expiresIn: session.ttl,
        user: {
          sub: user.sub,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
        },
      }),
      { status: 200, headers },
    );
  }

  // ---------- confirm ----------
  if (path === `${QR_PREFIX}confirm`) {
    if (originRejected(request)) {
      return jsonResponse(
        { action: "qr", ...errorPayload(ERROR_CODES.UNAUTHORIZED) },
        403,
        cors,
      );
    }

    const [authStatus, user] = await checkAuth(request, env);
    if (authStatus === TAG_BANNED) {
      return jsonResponse(
        {
          action: "qr",
          ...errorPayload(ERROR_CODES.ACCOUNT_BANNED),
          ban_reason: (user && user.ban_reason) || "",
        },
        403,
        cors,
      );
    }
    if (authStatus !== TAG_LOGGEDIN || !user) {
      return qrError(cors, ERROR_CODES.QR_NOT_LOGGED_IN, 401);
    }

    if (await rateLimited(env, "qr_limiter", `qr:confirm:${user.sub}`)) {
      return tooMany(cors);
    }

    const action = body.action === "cancel" ? "cancel" : "confirm";
    const res = await confirmQrTicket(env.db, {
      ticket,
      scanToken,
      action,
      scope: body.scope,
      userId: user.sub,
    });

    if (res.kind === "invalid") {
      return qrError(cors, ERROR_CODES.QR_TICKET_INVALID, 400);
    }
    if (res.kind === "expired") {
      return qrError(cors, ERROR_CODES.QR_TICKET_EXPIRED, 410);
    }
    if (res.kind === "scanned") {
      return qrError(cors, ERROR_CODES.QR_ALREADY_SCANNED, 409);
    }
    // 注意：confirmQrTicket 成功时返回 kind: "ok"（新建 confirmed）；
    // kind: "confirmed" 表示票本来就已经 confirmed。两者都要按成功响应，
    // 否则会掉进下面的“取消”兜底，出现“接口返回 canceled、电脑却已登录”。
    if (res.kind === "ok" || res.kind === "confirmed") {
      return jsonResponse(
        {
          action: "qr",
          ok: true,
          status: "confirmed",
          clientHint: res.row.client_hint,
          scope: res.row.scope === "public" ? "public" : "trusted",
        },
        200,
        cors,
      );
    }

    if (res.kind === "canceled") {
      return jsonResponse(
        {
          action: "qr",
          ok: true,
          status: "canceled",
          clientHint: res.row && res.row.client_hint,
        },
        200,
        cors,
      );
    }

    // 未知 kind 绝不能当“取消”返回：宁可报错，也不要静默把成功标成取消
    return qrError(cors, ERROR_CODES.QR_TICKET_INVALID, 400);
  }

  // ---------- cancel（桌面） ----------
  if (path === `${QR_PREFIX}cancel`) {
    const res = await cancelQrTicket(env.db, ticket, pollToken);
    if (res.kind === "invalid") {
      return qrError(cors, ERROR_CODES.QR_TICKET_INVALID, 400);
    }
    if (res.kind === "expired") {
      return qrError(cors, ERROR_CODES.QR_TICKET_EXPIRED, 410);
    }
    // canceled / confirmed 都是成功语义：confirmed 时登录已成立，桌面本来就在关窗
    return jsonResponse({ action: "qr", ok: true, status: res.kind }, 200, cors);
  }

  return null;
}
