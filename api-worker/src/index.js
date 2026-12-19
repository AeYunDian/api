import { cleanExpiredKv } from "./shared/kvWithD1.js";
import { cleanExpiredPsp } from "./services/relay/wsRelay.js";
import {
  handleIncomingReverseEmail,
  cleanExpiredReverseVerifications,
} from "./shared/email-reverse-verify.js";
import { cleanExpiredQrTickets } from "./services/account/qr-login.js";

import uniAPI from "./services/gateway/uniAPI.js";
import chatRoom from "./services/chat/ayChatRoom.js";
import uniCDN from "./services/cdn/jsdelivrCDN.js";
import i0UndzCn from "./services/image/i0.undz.cn.js";
import i1UndzCn from "./services/image/i1.undz.cn.js";
import i2UndzCn from "./services/image/i2.undz.cn.js";
import ayOnline from "./services/account/ayOnline.js";
import ayConsole from "./services/console/ayConsole.js";
import ayRelay from "./services/relay/wsRelay.js";
import ayAnalytics from "./services/analytics/ayAnalytics.js";
import ai from "./services/ai/ai.js";
import ayFiles from "./services/files/ayFiles.js";
import { handleShortLink } from "./services/console/shortlink.js";
import adminServices from "./shared/admin.js";
import qqPusher from "./services/qqpusher/qqPusher.js";

// const corsHeaders_GPO = {
//     'Access-Control-Allow-Origin': '*',
//     'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
//     'Access-Control-Allow-Headers': 'Content-Type',
// };

// const mobileRegex = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile|windows phone|phone|webos|kindle|tablet/i;

export default {
  async scheduled(controller, env) {
    await cleanExpiredKv(env.db);
    await cleanExpiredPsp(env.db);
    await cleanExpiredReverseVerifications(env.db);
    await cleanExpiredQrTickets(env.db);
  },
  async email(message, env, ctx) {
    try {
      await handleIncomingReverseEmail(message, env, ctx);
    } catch (err) {
      // 捕获解析异常，防止格式错误的邮件导致 Worker 崩溃
      console.error("[Email Handler] Error processing incoming email:", err);
    }
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const hostname = url.hostname;
    //     let _tm_path;
    // try {
    //   _tm_path = decodeURIComponent(url.pathname);
    // } catch {
    //   _tm_path = url.pathname; // 解码失败时直接使用原路径
    // }
    // const path = _tm_path;

    // const userAgent = request.headers.get('User-Agent') || '';
    // const platform = request.headers.get('sec-ch-ua-platform') || '';

    // const cookie = request.headers.get('Cookie') || '';
    // const db = env.db;
    // const kv = env.kv;
    // const isWechat = !!userAgent.match(/MicroMessenger/i);
    // const clientIP = request.headers.get('CF-Connecting-IP');
    // const isMobile = mobileRegex.test(userAgent) || false;
    // const cookies = parse(cookie);

    try {


      // 短链接跳转（go.undz.cn/{code}）
      if (hostname === "go.undz.cn")
        return await handleShortLink(request, env, ctx);

      if (hostname === "console.undz.cn")
        return await ayConsole.fetch(request, env);

      // AyAccount 集中服务
      if (hostname === "online.undz.cn")
        return await ayOnline.fetch(request, env);

      // 图床服务
      if (hostname === "i0.undz.cn") return await i0UndzCn.fetch(request);
      if (hostname === "i1.undz.cn") return await i1UndzCn.fetch(request);
      if (hostname === "i2.undz.cn") return await i2UndzCn.fetch(request);

      // P2P 打洞 / ws 中继服务
      if (hostname === "relay.undz.cn")
        return await ayRelay.fetch(request, env, ctx);

      // 站点分析服务
      if (hostname === "mysites.undz.cn")
        return await ayAnalytics.fetch(request, env);

      // jsdelivr 代理服务
      if (hostname === "cdn.undz.cn") return await uniCDN.fetch(request, env);

      if (hostname === "undz.cn") return env.assets.fetch(request);

      // ai 服务
      if (hostname === "ai.undz.cn") return await ai.fetch(request, env);

      if (hostname === "qqpusher.undz.cn") return await qqPusher.fetch(request, env);
      // 文件分享服务
      if (hostname === "files.undz.cn")
        return await ayFiles.fetch(request, env);

      // 直接走前端404
      if (hostname === "mail.undz.cn" || hostname === "mail.io.hb.cn")
        return env.assets.fetch(request);

      // 通用API服务
      if (hostname === "api.undz.cn" || hostname === "api.io.hb.cn")
        return await uniAPI.fetch(request, env);

      // IE8 怀旧聊天室服务
      if (hostname === "chat.undz.cn" || hostname === "c.undz.cn")
        return await chatRoom.fetch(request, env);


      if (hostname === "kv.undz.cn")
        return await adminServices.fetch(request, env);

      return env.assets.fetch(request);
    } catch (err) {
      console.error(err);
      return new Response(
        // ``,
        `<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<title>500 Internal Server Error</title>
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
<div class="pagination-view"><div class="step1"><div class="pageTitle">500 Internal Server Error</div><p class="pageDescription"><p>Worker threw exception: ${err.message}</p><p>Stack: ${err.stack || "no stack"}</p></p></div></div>
</div><footer>&copy; 2026 AeYunDian. All rights reserved.</footer><script>
const $=(sel,ctx=document)=>ctx.querySelector(sel);const pages={s1:$("div.step1")};let currentPage=null;function changePage(target,direction="next"){if(!pages[target])return;if(target===currentPage)return;Object.keys(pages).forEach((key)=>{pages[key].style.display="none";pages[key].classList.remove("slide-in-next","slide-in-back")});const activeEl=pages[target];activeEl.style.display="block";void activeEl.offsetWidth;activeEl.classList.add(direction==="back"?"slide-in-back":"slide-in-next");currentPage=target}changePage("s1","back");
</script></body>
</html>`,
        { status: 500, headers: { "Content-Type": "text/html" } },
      );
    }
  },
};
