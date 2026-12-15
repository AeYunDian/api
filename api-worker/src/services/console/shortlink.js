// services/console/shortlink.js
// go.undz.cn —— 短链公开跳转 + 可选密码页。
// 只读短链表，不提供任何写操作；写操作在 routes/links.js（console.undz.cn）。

import {
  hashPassword,
  fromBase64,
  hmacSha256,
} from "../account/auth/crypto.js";
import {
  CODE_CHARS_ADMIN,
  CODE_LEN_MAX,
  PASSWORD_COOKIE_TTL,
  PASSWORD_MAX_ATTEMPTS,
  PASSWORD_WINDOW_MS,
} from "./config.js";

const SERVICE_NAME = "AyShortLink";

/* ───────────────────────── 小工具 ───────────────────────── */

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

function getCookie(request, name) {
  const raw = request.headers.get("Cookie");
  if (!raw) return null;
  for (const part of raw.split(/;\s*/)) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== name) continue;
    const value = part.slice(eq + 1);
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return null;
}

/** 短码 → 稳定的 Cookie 名（短码可能含 `/`，不能直接做 Cookie 名） */
function cookieNameFor(code) {
  let hash = 5381;
  for (let i = 0; i < code.length; i++) {
    hash = ((hash << 5) + hash + code.charCodeAt(i)) | 0;
  }
  return `SL_${(hash >>> 0).toString(36)}`;
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function bytesEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function renderPage({ status, title, heading, sub, body }) {
  const html = `
<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<title>${escapeHtml(title)} - ${SERVICE_NAME}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>async function startWave(){const titles=document.querySelectorAll(".header-title");if(!titles.length)return;const total=titles.length,duration=1.3,interval=.3;titles.forEach((el)=>{el.style.animation="none";void el.offsetHeight;el.style.animation=\`colorChange \${duration}s ease forwards\`;const index=Array.from(titles).indexOf(el);el.style.animationDelay=index*interval+"s";el.style.animationPlayState="running"});await new Promise((resolve)=>setTimeout(resolve,1000));const lastDelay=(total-1)*interval,totalTime=lastDelay+duration;setTimeout(startWave,totalTime*1000)}document.addEventListener("DOMContentLoaded",startWave);</script>
<style>
.header-title{font-weight:bold;user-select:none;font-size:22px;display:inline-block;--text-color:#3f80ca;color:var(--text-color)}
.header{font-size:0}
@keyframes colorChange{0%{color:var(--text-color)}50%{color:#8eaccf}100%{color:var(--text-color)}}
*{margin:0;padding:0;box-sizing:border-box;font-family:"Segoe UI","Helvetica Neue","Lucida Grande","Roboto","Ebrima","Nirmala UI","Gadugi","Segoe Xbox Symbol","Segoe UI Symbol","Meiryo UI","Khmer UI","Tunga","Lao UI","Raavi","Iskoola Pota","Latha","Leelawadee","Microsoft YaHei UI","Microsoft JhengHei UI","Malgun Gothic","Estrangelo Edessa","Microsoft Himalaya",sans-serif,"Microsoft New Tai Lue","Microsoft PhagsPa","Microsoft Tai Le","Microsoft Yi Baiti","Mongolian Baiti","MV Boli","Myanmar Text","Cambria Math"}p{font-size:15px;line-height:1.25rem;color:#1b1b1b}
body{overflow:hidden;background:#f4f2f9;display:flex;justify-content:center;color-scheme:light;align-items:center;min-height:100vh;background-image:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1366 768"><rect width="1366" height="768" fill="%23000000"/><g fill="%23FFFFFF"><path fill-opacity="0.0392" d="M 1029.4 357.5 L 1366 759.1 L 1366 0 L 1137.7 0 Z"/><path fill-opacity="0.1569" d="M 1138.1 0 L 993.3 768 L 1366 768 L 1366 244 C 1290.7 121.6 1219.2 41.1 1178.7 0 Z"/><path fill-opacity="0.2000" d="M 949.8 768 c 92.6 -170.6 213 -440.3 269.4 -768 L 585 0 L 587.1 766 Z"/><path fill-opacity="0.2588" d="M 1175.6 768 C 1123.6 563.3 1027.4 275.2 856.2 0 L 476.4 0 L 471.1 768 Z"/><path fill-opacity="0.3569" d="M 777.5 768 C 661.9 348.8 427.2 21.4 401.2 25.4 L 323.1 768 Z"/><path fill-opacity="0.4392" d="M 178.44 766.86 L 308.7 768 C 381.7 604.6 481.6 344.3 562.2 0 L 0 0 Z"/><path fill-opacity="0.5098" d="M 146 0 L 0 0 L 0 768 L 394.2 768 C 327.7 475.3 228.5 201 146 0 Z"/></g><rect width="1366" height="768" fill="%234285F4" fill-opacity="0.8"/></svg>');background-size:cover;background-repeat:no-repeat;background-position:14.6% 22.8%}
.card{animation:fadeIn .3s ease-in;position:relative;max-width:calc(100% - 40px);width:440px;padding:44px;background-color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);min-width:320px;overflow:hidden}
.pageTitle{color:#1b1b1b;font-size:1.5rem;font-weight:600;margin-top:16px;margin-bottom:12px}
.pageDescription{margin-bottom:12px;margin-top:0}
.pagination-view{position:relative;overflow:hidden}
.pagination-view>div{display:none}
.pagination-view>div.slide-in-next{animation:show-from-right .25s cubic-bezier(.5,0,.5,1) both}
.pagination-view>div.slide-in-back{animation:show-from-left .25s cubic-bezier(.5,0,.5,1) both}
footer{text-align: center;width:100%;bottom:0;position:absolute;margin-bottom:5px;color:#000}
input[type="password"]{width:100%;padding:12px 14px;border:1px solid rgba(0,0,0,.32);border-radius:4px;background:#fff;color:rgba(0,0,0,.87);font-size:15px;font-family:inherit;line-height:1.4;outline:none}
input[type="password"]:focus{border-color:#1976d2}
button{width:100%;margin-top:14px;padding:12px;border:none;background:#1976d2;color:#fff;font-size:15px;font-weight:500;font-family:inherit;letter-spacing:.5px;cursor:pointer}
button:hover{background:#1565c0}
button:active{background:#0d47a1}
.error{margin-bottom:14px;padding:10px 12px;border-radius:6px;background:#fce8e6;
  border:1px solid #f5c6cb;color:#b3261e;font-size:13px;line-height:1.5;text-align:center}
@keyframes show-from-right{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
@keyframes show-from-left{from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}}
@media (prefers-reduced-motion:reduce){.pagination-view>div.slide-in-next,.pagination-view>div.slide-in-back{animation:none}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@media (max-width:600px){body{background-image:none;background-color:#fff;align-items:flex-start}.card{width:100vw;max-width:100vw;min-height:100vh;min-height:100dvh;padding:24px;margin:0;border-radius:0;box-shadow:none}}
</style></head>
<body>
<noscript><style>.pagination-view>div{display: unset !important}</style></noscript>
<div class="card">
<div class="header"><span class="header-title">A</span><span class="header-title">y</span><span class="header-title">S</span><span class="header-title">e</span><span class="header-title">r</span><span class="header-title">v</span><span class="header-title">i</span><span class="header-title">c</span><span class="header-title">e</span></div>
<div class="pagination-view"><div class="step1"><div class="pageTitle">${escapeHtml(heading)}</div><p class="pageDescription">${sub ? `<span>${escapeHtml(sub)}</span>` : ""}</p>
${body || ""}</div></div>
</div><footer>&copy; 2026 AeYunDian ${SERVICE_NAME}. All rights reserved.</footer><script>
const $=(sel,ctx=document)=>ctx.querySelector(sel);const pages={s1:$("div.step1")};let currentPage=null;function changePage(target,direction="next"){if(!pages[target])return;if(target===currentPage)return;Object.keys(pages).forEach((key)=>{pages[key].style.display="none";pages[key].classList.remove("slide-in-next","slide-in-back")});const activeEl=pages[target];activeEl.style.display="block";void activeEl.offsetWidth;activeEl.classList.add(direction==="back"?"slide-in-back":"slide-in-next");currentPage=target}changePage("s1","back");
</script></body>
</html>
`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function notFoundPage() {
  return new Response(`<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<title>404 Not Found - ${SERVICE_NAME}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>async function startWave(){const titles=document.querySelectorAll(".header-title");if(!titles.length)return;const total=titles.length,duration=1.3,interval=.3;titles.forEach((el)=>{el.style.animation="none";void el.offsetHeight;el.style.animation=\`colorChange \${duration}s ease forwards\`;const index=Array.from(titles).indexOf(el);el.style.animationDelay=index*interval+"s";el.style.animationPlayState="running"});await new Promise((resolve)=>setTimeout(resolve,1000));const lastDelay=(total-1)*interval,totalTime=lastDelay+duration;setTimeout(startWave,totalTime*1000)}document.addEventListener("DOMContentLoaded",startWave);</script>
<style>
.header-title{font-weight:bold;user-select:none;font-size:22px;display:inline-block;--text-color:#3f80ca;color:var(--text-color)}
.header{font-size:0}
@keyframes colorChange{0%{color:var(--text-color)}50%{color:#8eaccf}100%{color:var(--text-color)}}
*{margin:0;padding:0;box-sizing:border-box;font-family:"Segoe UI","Helvetica Neue","Lucida Grande","Roboto","Ebrima","Nirmala UI","Gadugi","Segoe Xbox Symbol","Segoe UI Symbol","Meiryo UI","Khmer UI","Tunga","Lao UI","Raavi","Iskoola Pota","Latha","Leelawadee","Microsoft YaHei UI","Microsoft JhengHei UI","Malgun Gothic","Estrangelo Edessa","Microsoft Himalaya",sans-serif,"Microsoft New Tai Lue","Microsoft PhagsPa","Microsoft Tai Le","Microsoft Yi Baiti","Mongolian Baiti","MV Boli","Myanmar Text","Cambria Math"}p{font-size:15px;line-height:1.25rem;color:#1b1b1b}
body{overflow:hidden;background:#f4f2f9;display:flex;justify-content:center;color-scheme:light;align-items:center;min-height:100vh;background-image:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1366 768"><rect width="1366" height="768" fill="%23000000"/><g fill="%23FFFFFF"><path fill-opacity="0.0392" d="M 1029.4 357.5 L 1366 759.1 L 1366 0 L 1137.7 0 Z"/><path fill-opacity="0.1569" d="M 1138.1 0 L 993.3 768 L 1366 768 L 1366 244 C 1290.7 121.6 1219.2 41.1 1178.7 0 Z"/><path fill-opacity="0.2000" d="M 949.8 768 c 92.6 -170.6 213 -440.3 269.4 -768 L 585 0 L 587.1 766 Z"/><path fill-opacity="0.2588" d="M 1175.6 768 C 1123.6 563.3 1027.4 275.2 856.2 0 L 476.4 0 L 471.1 768 Z"/><path fill-opacity="0.3569" d="M 777.5 768 C 661.9 348.8 427.2 21.4 401.2 25.4 L 323.1 768 Z"/><path fill-opacity="0.4392" d="M 178.44 766.86 L 308.7 768 C 381.7 604.6 481.6 344.3 562.2 0 L 0 0 Z"/><path fill-opacity="0.5098" d="M 146 0 L 0 0 L 0 768 L 394.2 768 C 327.7 475.3 228.5 201 146 0 Z"/></g><rect width="1366" height="768" fill="%234285F4" fill-opacity="0.8"/></svg>');background-size:cover;background-repeat:no-repeat;background-position:14.6% 22.8%}
.card{animation:fadeIn .3s ease-in;position:relative;max-width:calc(100% - 40px);width:440px;padding:44px;background-color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);min-width:320px;overflow:hidden}
.pageTitle{color:#1b1b1b;font-size:1.5rem;font-weight:600;margin-top:16px;margin-bottom:12px}
.pageDescription{margin-bottom:12px;margin-top:0}
.pagination-view{position:relative;overflow:hidden}
.pagination-view>div{display:none}
.pagination-view>div.slide-in-next{animation:show-from-right .25s cubic-bezier(.5,0,.5,1) both}
.pagination-view>div.slide-in-back{animation:show-from-left .25s cubic-bezier(.5,0,.5,1) both}
footer{text-align: center;width:100%;bottom:0;position:absolute;margin-bottom:5px;color:#000}
@keyframes show-from-right{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
@keyframes show-from-left{from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}}
@media (prefers-reduced-motion:reduce){.pagination-view>div.slide-in-next,.pagination-view>div.slide-in-back{animation:none}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@media (max-width:600px){body{background-image:none;background-color:#fff;align-items:flex-start}.card{width:100vw;max-width:100vw;min-height:100vh;min-height:100dvh;padding:24px;margin:0;border-radius:0;box-shadow:none}}
</style></head>
<body>
<noscript><style>.pagination-view>div{display: unset !important}</style></noscript>
<div class="card">
<div class="header"><span class="header-title">A</span><span class="header-title">y</span><span class="header-title">S</span><span class="header-title">e</span><span class="header-title">r</span><span class="header-title">v</span><span class="header-title">i</span><span class="header-title">c</span><span class="header-title">e</span></div>
<div class="pagination-view"><div class="step1"><div class="pageTitle">链接不存在或已失效</div><p class="pageDescription"><span>请检查地址是否输入正确，或联系分享者确认链接是否仍然有效。</span></p></div></div>
</div><footer>&copy; 2026 AeYunDian ${SERVICE_NAME}. All rights reserved.</footer><script>
const $=(sel,ctx=document)=>ctx.querySelector(sel);const pages={s1:$("div.step1")};let currentPage=null;function changePage(target,direction="next"){if(!pages[target])return;if(target===currentPage)return;Object.keys(pages).forEach((key)=>{pages[key].style.display="none";pages[key].classList.remove("slide-in-next","slide-in-back")});const activeEl=pages[target];activeEl.style.display="block";void activeEl.offsetWidth;activeEl.classList.add(direction==="back"?"slide-in-back":"slide-in-next");currentPage=target}changePage("s1","back");
</script></body>
</html>`, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function passwordPage(hasError) {
  const body = `
${hasError ? '<div class="error">密码错误，请重试</div>' : ""}
<form method="POST" action="">
  <input type="password" name="password" placeholder="请输入访问密码" required autofocus
         autocomplete="current-password" maxlength="64">
  <button type="submit">继续访问</button>
</form>`;
  return renderPage({
    status: hasError ? 403 : 401,
    title: "受保护的链接",
    heading: "此链接需要密码",
    sub: "该短链接已开启访问保护，请输入密码后继续。",
    body,
  });
}

/* ───────────────────────── 短码与密码 ───────────────────────── */

/** 查询用：接受管理员的超集字符集，长度 1–250 */
function isLookupableCode(code) {
  return (
    typeof code === "string" &&
    code.length > 0 &&
    code.length <= CODE_LEN_MAX &&
    CODE_CHARS_ADMIN.test(code) &&
    !code.includes("//")
  );
}

/** 用 code 做 HMAC 的免密 Cookie，避免一个链接的凭证被拿去开另一个 */
async function issueUnlockToken(env, code) {
  const exp = nowSec() + PASSWORD_COOKIE_TTL;
  const sig = await hmacSha256(env.JWT_KEY || "", `${code}.${exp}`);
  return `${exp}.${sig}`;
}

async function verifyUnlockToken(env, code, token) {
  if (typeof token !== "string") return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number.parseInt(token.slice(0, dot), 10);
  if (!Number.isFinite(exp) || exp < nowSec()) return false;
  const expected = await hmacSha256(env.JWT_KEY || "", `${code}.${exp}`);
  return constantTimeEqual(expected, token.slice(dot + 1));
}

async function verifyPassword(rec, password) {
  if (!rec.password_hash || !rec.password_salt) return false;
  try {
    const salt = fromBase64(rec.password_salt);
    const derived = await hashPassword(password, salt);
    return bytesEqual(derived, fromBase64(rec.password_hash));
  } catch {
    return false;
  }
}

async function readPassword(request) {
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (contentType.includes("application/json")) {
      const body = await request.json();
      return typeof body?.password === "string" ? body.password : null;
    }
    const form = await request.formData();
    const value = form.get("password");
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}

/* ───────────────────────── 密码尝试限流（进程内软限制） ───────────────────────── */

const attemptBuckets = new Map();

function tooManyAttempts(key) {
  const bucket = attemptBuckets.get(key);
  return Boolean(
    bucket &&
    bucket.reset > Date.now() &&
    bucket.count >= PASSWORD_MAX_ATTEMPTS,
  );
}

function recordFailure(key) {
  const now = Date.now();
  let bucket = attemptBuckets.get(key);
  if (!bucket || bucket.reset <= now) {
    bucket = { count: 0, reset: now + PASSWORD_WINDOW_MS };
    attemptBuckets.set(key, bucket);
  }
  bucket.count += 1;

  // 简单的容量保护：避免 Map 无限增长
  if (attemptBuckets.size > 2000) {
    for (const [k, v] of attemptBuckets) {
      if (v.reset <= now) attemptBuckets.delete(k);
    }
  }
}

/* ───────────────────────── 跳转 ───────────────────────── */

function redirectTo(target) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

async function bumpClick(env, id) {
  try {
    await env.db
      .prepare(
        "UPDATE short_links SET click_count = click_count + 1, last_clicked_at = ? WHERE id = ?",
      )
      .bind(nowSec(), id)
      .run();
  } catch {
    /* 计数失败不影响跳转 */
  }
}

function scheduleClick(env, ctx, id) {
  const task = bumpClick(env, id);
  if (ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(task);
  }
}

function safeTarget(target) {
  try {
    const url = new URL(target);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/* ───────────────────────── 入口 ───────────────────────── */

export async function handleShortLink(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (path === "/health") {
    return jsonResponse({ ok: true, service: "shortlink" });
  }

  if (method !== "GET" && method !== "HEAD" && method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD, POST, OPTIONS" },
    });
  }

  // 取 path 的第一段之后的所有内容作为短码；解码失败按不存在处理
  let code;
  try {
    code = decodeURIComponent(path.slice(1));
  } catch {
    return notFoundPage();
  }
  code = code.replace(/\/+$/, "");

  if (!isLookupableCode(code)) {
    return notFoundPage();
  }

  let rec;
  try {
    rec = await env.db
      .prepare(
        `SELECT id, code, target, password_hash, password_salt, expires_at, status
           FROM short_links WHERE code = ?`,
      )
      .bind(code)
      .first();
  } catch {
    return notFoundPage();
  }

  if (!rec || rec.status !== "active") {
    return notFoundPage();
  }
  if (rec.expires_at && rec.expires_at <= nowSec()) {
    return notFoundPage();
  }

  const target = safeTarget(rec.target);
  if (!target) {
    return notFoundPage();
  }

  const hasPassword = Boolean(rec.password_hash && rec.password_salt);
  const cookieName = cookieNameFor(code);

  /* —— 无密码：直接跳 —— */
  if (!hasPassword) {
    if (method === "POST") return notFoundPage();
    scheduleClick(env, ctx, rec.id);
    if (method === "HEAD") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: target,
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }
    return redirectTo(target);
  }

  /* —— 有密码 —— */
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";

  if (method === "POST") {
    if (tooManyAttempts(`${code}|${ip}`)) {
      return renderPage({
        status: 429,
        title: "请求过于频繁",
        heading: "尝试次数过多",
        sub: "请稍后再试。",
      });
    }

    const password = await readPassword(request);
    if (password === null) {
      return passwordPage(false);
    }
    if (!(await verifyPassword(rec, password))) {
      recordFailure(`${code}|${ip}`);
      return passwordPage(true);
    }

    const token = await issueUnlockToken(env, code);
    const headers = {
      Location: target,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Set-Cookie": `${cookieName}=${encodeURIComponent(token)}; Path=/; Max-Age=${PASSWORD_COOKIE_TTL}; HttpOnly; Secure; SameSite=Lax`,
    };
    scheduleClick(env, ctx, rec.id);
    return new Response(null, { status: 302, headers });
  }

  const token = getCookie(request, cookieName);
  if (token && (await verifyUnlockToken(env, code, token))) {
    scheduleClick(env, ctx, rec.id);
    return redirectTo(target);
  }

  return passwordPage(false);
}
