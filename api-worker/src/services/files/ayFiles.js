// files.undz.cn

// ========== 内嵌页面 ==========
const NOT_FOUND_HTML = `<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<title>404 Not Found - AyFiles</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>async function startWave(){const titles=document.querySelectorAll(".header-title");if(!titles.length)return;const total=titles.length,duration=1.3,interval=.3;titles.forEach((el)=>{el.style.animation="none";void el.offsetHeight;el.style.animation=\`colorChange \${duration}s ease forwards\`;const index=Array.from(titles).indexOf(el);el.style.animationDelay=index*interval+"s";el.style.animationPlayState="running"});await new Promise((resolve)=>setTimeout(resolve,1000));const lastDelay=(total-1)*interval,totalTime=lastDelay+duration;setTimeout(startWave,totalTime*1000)}document.addEventListener("DOMContentLoaded",startWave);</script>
<style>
.header-title{font-weight:bold;user-select:none;font-size:22px;display:inline-block;--text-color:#3f80ca;color:var(--text-color)}
.header{font-size:0}
@keyframes colorChange{0%{color:var(--text-color)}50%{color:#8eaccf}100%{color:var(--text-color)}}
*{margin:0;padding:0;box-sizing:border-box;font-family:"Segoe UI","Helvetica Neue","Lucida Grande","Roboto","Ebrima","Nirmala UI","Gadugi","Segoe Xbox Symbol","Segoe UI Symbol","Meiryo UI","Khmer UI","Tunga","Lao UI","Raavi","Iskoola Pota","Latha","Leelawadee","Microsoft YaHei UI","Microsoft JhengHei UI","Malgun Gothic","Estrangelo Edessa","Microsoft Himalaya",sans-serif,"Microsoft New Tai Lue","Microsoft PhagsPa","Microsoft Tai Le","Microsoft Yi Baiti","Mongolian Baiti","MV Boli","Myanmar Text","Cambria Math"}
p{font-size:15px;line-height:1.25rem;color:#1b1b1b}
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
<div class="header"><span class="header-title">A</span><span class="header-title">y</span><span class="header-title">F</span><span class="header-title">i</span><span class="header-title">l</span><span class="header-title">e</span><span class="header-title">s</span></div>
<div class="pagination-view"><div class="step1"><div class="pageTitle">文件不存在</div><p class="pageDescription"><span>你访问的文件不存在，或已过期、已被删除。</span></p></div></div>
</div><footer>&copy; 2026 AeYunDian AyFiles. All rights reserved.</footer><script>
const $=(sel,ctx=document)=>ctx.querySelector(sel);const pages={s1:$("div.step1")};let currentPage=null;function changePage(target,direction="next"){if(!pages[target])return;if(target===currentPage)return;Object.keys(pages).forEach((key)=>{pages[key].style.display="none";pages[key].classList.remove("slide-in-next","slide-in-back")});const activeEl=pages[target];activeEl.style.display="block";void activeEl.offsetWidth;activeEl.classList.add(direction==="back"?"slide-in-back":"slide-in-next");currentPage=target}changePage("s1","back");
</script></body>
</html>`;

function passwordPage(hasError) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<title>文件访问保护 - AyFiles</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>
async function startWave(){const titles=document.querySelectorAll(".header-title");if(!titles.length)return;const total=titles.length,duration=1.3,interval=.3;titles.forEach((el)=>{el.style.animation="none";void el.offsetHeight;el.style.animation=\`colorChange \${duration}s ease forwards\`;const index=Array.from(titles).indexOf(el);el.style.animationDelay=index*interval+"s";el.style.animationPlayState="running"});await new Promise((resolve)=>setTimeout(resolve,1000));const lastDelay=(total-1)*interval,totalTime=lastDelay+duration;setTimeout(startWave,totalTime*1000)}document.addEventListener("DOMContentLoaded",startWave);
</script>
<style>
.header-title{font-weight:bold;user-select:none;font-size:22px;display:inline-block;--text-color:#3f80ca;color:var(--text-color)}
.header{font-size:0}
@keyframes colorChange{0%{color:var(--text-color)}50%{color:#8eaccf}100%{color:var(--text-color)}}
*{margin:0;padding:0;box-sizing:border-box;font-family:"Segoe UI","Helvetica Neue","Lucida Grande","Roboto","Ebrima","Nirmala UI","Gadugi","Segoe Xbox Symbol","Segoe UI Symbol","Meiryo UI","Khmer UI","Tunga","Lao UI","Raavi","Iskoola Pota","Latha","Leelawadee","Microsoft YaHei UI","Microsoft JhengHei UI","Malgun Gothic","Estrangelo Edessa","Microsoft Himalaya",sans-serif,"Microsoft New Tai Lue","Microsoft PhagsPa","Microsoft Tai Le","Microsoft Yi Baiti","Mongolian Baiti","MV Boli","Myanmar Text","Cambria Math"}
p{font-size:15px;line-height:1.25rem;color:#1b1b1b}
.card{animation:fadeIn .3s ease-in;position:relative;max-width:calc(100% - 40px);width:440px;padding:44px;background-color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);min-width:320px;overflow:hidden}
body{overflow:hidden;background:#f4f2f9;display:flex;justify-content:center;color-scheme:light;align-items:center;min-height:100vh;background-image:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1366 768"><rect width="1366" height="768" fill="%23000000"/><g fill="%23FFFFFF"><path fill-opacity="0.0392" d="M 1029.4 357.5 L 1366 759.1 L 1366 0 L 1137.7 0 Z"/><path fill-opacity="0.1569" d="M 1138.1 0 L 993.3 768 L 1366 768 L 1366 244 C 1290.7 121.6 1219.2 41.1 1178.7 0 Z"/><path fill-opacity="0.2000" d="M 949.8 768 c 92.6 -170.6 213 -440.3 269.4 -768 L 585 0 L 587.1 766 Z"/><path fill-opacity="0.2588" d="M 1175.6 768 C 1123.6 563.3 1027.4 275.2 856.2 0 L 476.4 0 L 471.1 768 Z"/><path fill-opacity="0.3569" d="M 777.5 768 C 661.9 348.8 427.2 21.4 401.2 25.4 L 323.1 768 Z"/><path fill-opacity="0.4392" d="M 178.44 766.86 L 308.7 768 C 381.7 604.6 481.6 344.3 562.2 0 L 0 0 Z"/><path fill-opacity="0.5098" d="M 146 0 L 0 0 L 0 768 L 394.2 768 C 327.7 475.3 228.5 201 146 0 Z"/></g><rect width="1366" height="768" fill="%234285F4" fill-opacity="0.8"/></svg>');background-size:cover;background-repeat:no-repeat;background-position:14.6% 22.8%}
.pageTitle{color:#1b1b1b;font-size:1.5rem;font-weight:600;margin-top:16px;margin-bottom:12px}
.pageDescription{margin-bottom:12px;margin-top:0}
.pagination-view{position:relative;overflow:hidden}
.pagination-view>div{display:none}
.pagination-view>div.slide-in-next{animation:show-from-right .25s cubic-bezier(.5,0,.5,1) both}
.pagination-view>div.slide-in-back{animation:show-from-left .25s cubic-bezier(.5,0,.5,1) both}
footer{text-align: center;width:100%;bottom:0;position:absolute;margin-bottom:5px;color:#fff}
@keyframes show-from-right{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
@keyframes show-from-left{from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}}
@media (prefers-reduced-motion:reduce){.pagination-view>div.slide-in-next,.pagination-view>div.slide-in-back{animation:none}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@media (max-width:600px){body{background-image:none;background-color:#fff;align-items:flex-start}.card{width:100vw;max-width:100vw;min-height:100vh;min-height:100dvh;padding:24px;margin:0;border-radius:0;box-shadow:none}}
input[type="password"]{width:100%;padding:12px 14px;border:1px solid rgba(0,0,0,.32);border-radius:4px;background:#fff;color:rgba(0,0,0,.87);font-size:15px;font-family:inherit;line-height:1.4;outline:none}
input[type="password"]:focus{border-color:#1976d2}
button{width:100%;margin-top:14px;padding:12px;border:none;background:#1976d2;color:#fff;font-size:15px;font-weight:500;font-family:inherit;letter-spacing:.5px;cursor:pointer}
button:hover{background:#1565c0}
button:active{background:#0d47a1}
.error{margin-bottom:14px;padding:10px 12px;border-radius:4px;background:#fdecea;border:1px solid #f5c6cb;color:#b71c1c;font-size:13px;line-height:1.5;text-align:center}
</style></head>
<body>
<noscript><style>.pagination-view>div{display: unset !important}</style></noscript>
<div class="card">
<div class="header"><span class="header-title">A</span><span class="header-title">y</span><span class="header-title">F</span><span class="header-title">i</span><span class="header-title">l</span><span class="header-title">e</span><span class="header-title">s</span></div>
<div class="pagination-view"><div class="step1"><div class="pageTitle">受保护的文件</div><p class="pageDescription"><span>该文件需要密码才能访问</span></p>${hasError ? '<div class="error">密码错误，请重试</div>' : ""}
<form method="POST" action="">
<input type="password" name="password" placeholder="请输入访问密码" required autofocus>
<button type="submit">下载</button>
</form></div></div>
</div><footer>&copy; 2026 AeYunDian AyFiles. All rights reserved.</footer><script>
const $=(sel,ctx=document)=>ctx.querySelector(sel);const pages={s1:$("div.step1")};let currentPage=null;function changePage(target,direction="next"){if(!pages[target])return;if(target===currentPage)return;Object.keys(pages).forEach((key)=>{pages[key].style.display="none";pages[key].classList.remove("slide-in-next","slide-in-back")});const activeEl=pages[target];activeEl.style.display="block";void activeEl.offsetWidth;activeEl.classList.add(direction==="back"?"slide-in-back":"slide-in-next");currentPage=target}changePage("s1","back");
</script></body>
</html>`;

  return new Response(html, {
    status: hasError ? 403 : 401,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function notFound() {
  return new Response(NOT_FOUND_HTML, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

// ========== 工具 ==========
// RFC 4648 Base32（无 padding），用于把 code 转成合法的 cookie 名片段
function base32Encode(input) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = new TextEncoder().encode(input);
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 31];
  }
  return output;
}

function getCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  if (!cookie) return null;
  const parts = cookie.split(/;\s*/);
  for (const p of parts) {
    const eq = p.indexOf("=");
    if (eq === -1) continue;
    const k = p.slice(0, eq).trim();
    if (k === name) {
      let v = p.slice(eq + 1);
      try {
        v = decodeURIComponent(v);
      } catch {
        /* keep raw */
      }
      return v;
    }
  }
  return null;
}

// 清除 cookie 的响应头（Path=/ 尽量覆盖大部分场景）
function clearCookieHeader(name) {
  return `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`;
}

// 从 POST body 中提取 password / pw（兼容 JSON、表单、纯文本）
async function extractPasswordFromBody(request) {
  const ct = (request.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (ct.includes("application/json")) {
      const body = await request.json();
      if (body && typeof body.password === "string") return body.password;
      if (body && typeof body.pw === "string") return body.pw;
    } else if (
      ct.includes("application/x-www-form-urlencoded") ||
      ct.includes("multipart/form-data")
    ) {
      const form = await request.formData();
      const v = form.get("password") || form.get("pw");
      if (typeof v === "string") return v;
    } else if (ct.includes("text/plain")) {
      const t = await request.text();
      if (t) return t.trim();
    }
  } catch {
    /* ignore */
  }
  return null;
}

// ========== Worker ==========
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/files/")) {
      let code = path.slice("/files/".length);
      try {
        code = decodeURIComponent(code);
      } catch {
        /* keep raw */
      }
      code = code.replace(/\/+$/, "");
      if (!code) return notFound();

      let rec;
      try {
        rec = await env.db
          .prepare("SELECT * FROM file_manager WHERE code = ?")
          .bind(code)
          .first();
      } catch (err) {
        if (env.DEBUG) console.error("files lookup error:", err);
        return notFound();
      }
      if (!rec) return notFound();

      const now = Math.floor(Date.now() / 1000);
      if (rec.expiration_at && now > rec.expiration_at) {
        return notFound();
      }

      const cookieName = `FM_${base32Encode(code)}`;
      const clearHeader = clearCookieHeader(cookieName);

      // —— 提供文件 ——
      const serveFile = async () => {
        const obj = await env.STORAGE_BUCKET.get(rec.r2_key);
        if (!obj) return notFound();
        const filename = rec.path.split("/").pop() || "file";
        const headers = {
          "Content-Type": rec.mime_type || "application/octet-stream",
          "Content-Disposition":
            `attachment; filename="${filename}"; filename*=UTF-8''` +
            encodeURIComponent(filename),
          "Cache-Control": "private, max-age=0, no-store",
          "Set-Cookie": clearHeader,
        };
        if (obj.size) headers["Content-Length"] = String(obj.size);
        return new Response(obj.body, { status: 200, headers });
      };

      // —— 返回密码表单（带 / 不带错误） ——
      const servePasswordPage = (hasError) => {
        const res = passwordPage(hasError);
        const headers = new Headers(res.headers);
        headers.append("Set-Cookie", clearHeader);
        return new Response(res.body, { status: res.status, headers });
      };

      // 不需要密码：直接给
      if (!rec.need_password) {
        return serveFile();
      }

      // 需要密码：优先从 POST body 取，否则从 cookie 取
      let providedPw = null;
      if (request.method === "POST") {
        providedPw = await extractPasswordFromBody(request);
      }
      if (providedPw === null) {
        providedPw = getCookie(request, cookieName);
      }

      if (providedPw === null) {
        // 没提供密码 → 显示表单（无错误）
        return servePasswordPage(false);
      }
      if (providedPw !== rec.password) {
        // 密码错误 → 显示表单（带错误）
        return servePasswordPage(true);
      }
      // 密码正确 → 直出文件（同时清除 cookie）
      return serveFile();
    }

    return notFound();
  },
};
