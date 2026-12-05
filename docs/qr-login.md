# 扫码登录（账户 SDK 内建）设计与实施方案 · v2

> **状态：已实现（`ay-account` 3.3.0 / 2026-12）。**
> 后端：`services/account/qr-login.js`、`routes/account-qr.js`、`qr_login_tickets`；
> SDK：`iframe/qr.js`、`src/qr.js`（手机确认页）、`login({ mode: "qr" })`。

> **三句话版本**
>
> 1. 扫码登录是**独立的登录方式**，和第三方登录（OAuth）完全分开：独立页面、独立模块、独立消息、独立文案。
> 2. 所有接口收进 `/api/ayonline/qr/*`，确认页也由 webpack 构建，`appId` / 版本 / API 路径统一从
>    `shared/config/` 注入 —— 不再单开 `/api/qr` 前缀。
> 3. 二维码由 Worker 出 SVG 并 **base64 成 data URL**；桌面 2 秒轮询；拿到 Cookie 的同一个请求里
>    **删掉票据行**；手机确认时可选「私人设备 / 公共设备」，公共设备的 refresh 有效期减半。

---

## 0. 本版相对 v1 改了什么

先把你提的问题一次答完，正文再展开。

| # | 问题 | v1 | v2 | 为什么 |
|---|---|---|---|---|
| 1 | 为什么新开 `/api/qr` 前缀 | 确认页是公开静态页，发不出 `X-App-Id` / `X-SDK-VER`，只好避开闸门 | **取消**，全部收进 `/api/ayonline/qr/*`；确认页改成 webpack entry，构建期注入 `appId` 与版本 | 你说得对：一套 SDK 一套构建，凭据就该构建期填，不该为「页面发不出头」另开一条免闸门的路 |
| 2 | 与第三方登录混在一起 | 扫码页和 `page-oauth` 同属「其他登录方式」 | 彻底拆开：`page-qr` 独立页面、`iframe/qr.js` 独立模块、`qr.*` 独立文案，**不碰** `startOauth` | 两个功能的产品语义、失败模式、埋点都不同，混在一起以后必改坏 |
| 3 | 移动端是否显示 | 未处理 | 初始化时 JS 判断 `isPhoneUi()`，命中就 **`remove()` 掉入口**，且不做任何恢复 | 移动端扫码没有意义（自己在手机上）；用 CSS 隐藏会留 DOM 和事件，还会被后续 resize 带回来 |
| 4 | 开关放哪 | 只在 `#oauthExpand` 上方提了一句 | §8.3 明确定位：主按钮之下、第三方之上，`btn btn--text` + `#qrEntry` | 扫码是「另一种登录方式」，属于第一层入口；不能折叠进第三方面板 |
| 5 | SVG 转义 | 直接塞 SVG 字符串进 JSON | 服务端 `bytesToBase64()`，响应给 `qrImage` 完整 data URL | 手写转义迟早出错（引号、`<`、换行、非 ASCII），base64 之后前端一行 `img.src = qrImage` |
| 6 | 轮询节奏 | 2 秒 | 2 秒（不变） | 保持 |
| 7 | `login()` 的模式与配置 | 只有 `mode: "qr"` | `mode: "qr"` + `hideQrEntry`（是否显示入口）+ `allowQrFallback`（是否允许切回密码登录） | 两个都是宿主真实会调的开关 |
| 8 | 确认页未登录怎么办 | 跳 `login.html?redirect=…` | 确认页**直接引 SDK**：`sdk.verify()` → 未登录就 `sdk.login()` → 用返回结果继续；**不新增 redirect 参数** | 当前 SDK 确实没有 redirect 模式；与其给 `login.html` 加一个开放重定向风险点，不如让确认页自己持有会话 |
| 9 | 「已扫码」状态 | 有 `scanned`，但没有防第二台机器 | 新增 `qr/scan`：页面打开即请求，服务端下发 `scanToken` 并绑定；桌面轮询拿到 `scanned` 后在二维码上盖绿色勾 + 「已扫码，请在手机上确认登录」 | 视觉反馈 + 阻止第二台手机再确认，一举两得 |
| 10 | 封禁用户确认 | 写了 `confirm` 查 banned | 保留（并注明理由） | 你说得对，封禁用户通常登录不了；但 access token 有 10 分钟窗口，签发前再查一次成本几乎为零 |
| 11 | 限流 | 说「单独加一个限流器」，没给数 | 两个 binding，数值见 §10.2 | 你让我自己填，就按「正常流量 ×2~3 倍」填 |
| 12 | 灰度开关 | `QR_LOGIN` + 1079 | **删掉** | 明确不需要灰度；上线靠部署顺序控制，少一个分支少一类 bug |
| 13 | 公共环境登录 | 无 | 手机确认时可选「公共设备」，`REFRESH_TOKEN_TTL_PUBLIC` = 普通的一半（15 天），作用于桌面会话 | 公共电脑不该拿 30 天的 refresh |
| 14 | 票据清理 | 标 `consumed` 留行 | 下发 Cookie 后 **`DELETE` 该行**；取消保留、过期靠 cron（5 分钟宽限） | 票据用完即弃，不占存储；取消态要留给桌面轮询读，不能删 |

---

## 1. 目标与非目标

### 1.1 目标

| 目标 | 验收标准 |
|---|---|
| 桌面免密登录 | 手机扫码 + 确认，桌面 2 秒内拿到登录态（与密码登录同一套 Cookie） |
| 一行调用 | `account.login({ mode: "qr" })`，或在登录页点「扫码登录」 |
| 与密码登录同构 | 成功时 `login()` resolve `user`，iframe 照旧发 `loginSuccess` / `closeWindow` |
| 全屏 / 内嵌一致 | `container` 内嵌模式走宿主代理，不依赖第三方 Cookie |
| 只有桌面/平板有入口 | 手机初始化时入口被移除，且永不恢复 |
| 可运维 | 公共/私人设备两档会话；票据用完即删 |

### 1.2 非目标

- 不做原生 App 扫码 SDK（二维码是普通 URL，未来可加 Universal Link）。
- 不通过扫码给跨域宿主下发 Bearer token（现有模型就是 Cookie）。
- 不做「扫码授权第三方应用」——那是 `/api/oauth/authorize` 的事。
- 不做 WebSocket 推送（2 秒轮询够）。
- 不动 `docs/wechat-login.md` 里的小程序码方案。
- 不做灰度开关（按你的要求）。

---

## 2. 现状约束（只留影响设计的四条）

| # | 事实 | 影响 |
|---|---|---|
| 1 | SDK = 宿主 `main.js` + iframe `login.html`，inline 模式把请求代理给宿主（`parentRequest`） | 扫码页长在 iframe 里，inline 要补 `qr*` 消息 |
| 2 | 登录态只有 Cookie：`access_token` 10 分钟、`refresh_token` 30 天，`domain=.undz.cn`、`HttpOnly` | 最后一步必须由浏览器写 Cookie；refresh TTL 要能按「设备环境」分档 |
| 3 | `/api/ayonline/*` 有 `X-App-Id` + `X-SDK-VER` 闸门；`http.js` 的 CORS 只放行四个头 | 新接口挂在闸门内；**不新增自定义头**；闸门是兼容性过滤器，不是鉴权边界 |
| 4 | 「KV」是 D1 模拟的，没有 CAS；没有迁移系统 | 状态机用 D1 条件 `UPDATE`；建表仍走 `initDatabase()` |

> 关于闸门再多一句：`ALLOWED_APP_IDS` 是逗号分隔字符串，代码用的是 `.includes()`（子串匹配），
> 所以它本来就挡不住谁 —— 真正的安全边界是票据 + `pollToken` + `scanToken` + Cookie 会话。
> 让公开页带上 `X-App-Id` 不会降低安全性，只是让「所有 SDK 请求走同一条通道」。

---

## 3. 选型（不变）

| 方案 | 结论 |
|---|---|
| OAuth 2 Device Authorization Grant（RFC 8628） | ❌ 语义拧巴：`oauth_clients` 是给第三方应用用的，账号中心自己是 issuer |
| 微信小程序码（`docs/wechat-login.md`） | ❌ 本次不做，需要小程序资质 + 备案 |
| **自建一次性票据 + 手机确认页** | ✅ 只新增一条「产出登录态」的路径，签发逻辑与密码登录共用 |
| 纯前端 localStorage 轮询 | ❌ 多端不同步、XSS 直接可用 |

---

## 4. 端到端流程

```
桌面浏览器                         online.undz.cn                         手机
    │                                   │                                   │
    │ POST /api/ayonline/qr/create      │                                   │
    │──────────────────────────────────▶│ ticket + pollToken                │
    │◀── {ticket, pollToken, qrImage} ──│ 写 qr_login_tickets(pending)      │
    │ 渲染 base64 二维码                 │                                   │
    │                                   │  扫 /lib/ay-account/qr.html#t=…    │
    │                                   │◀──────────────────────────────────│
    │                                   │ POST /api/ayonline/qr/scan         │
    │                                   │ → scanned + 下发 scanToken         │
    │                                   │                                   │
    │ POST /api/ayonline/qr/poll (2s)   │                                   │
    │──────────────────────────────────▶│ 返回 scanned                      │
    │ 盖绿色勾「已扫码，请在手机上确认」   │                                   │
    │                                   │ 未登录？→ sdk.verify() / login()   │
    │                                   │ 选「私人 / 公共设备」→ 确认         │
    │                                   │ POST /api/ayonline/qr/confirm     │
    │                                   │ → confirmed(user_sub, scope)      │
    │ POST /api/ayonline/qr/poll        │                                   │
    │──────────────────────────────────▶│ DELETE 票据行（changes=1）         │
    │                                   │ 签发 access/refresh（按 scope）    │
    │◀── Set-Cookie ×2 + {user} ────────│                                   │
    │ 关闭弹窗，login() resolve(user)    │                                   │
```

### 4.1 状态机

```
                create
                  │
                  ▼
             ┌─────────┐   扫码打开确认页     ┌─────────┐
             │ pending │────────────────────▶│ scanned │
             └────┬────┘   (绑定 scanToken)  └────┬────┘
                  │ cancel                       │ confirm(scope)
                  └──────────────┬───────────────┘
                                 ▼
                           ┌───────────┐  poll(pollToken)   ┌──────────────┐
                           │ confirmed │───────────────────▶│ 行被 DELETE   │
                           └─────┬─────┘                    └──────────────┘
      手机取消 → canceled（保留行）│  120s 过期（cron 兜底清理）
                                 ▼
                          canceled / expired
```

- 只有 `pending` / `scanned` 能被 `confirm` 推进。
- 只有 `confirmed` 能被 `poll` 消费；消费即删行，**没有 `consumed` 状态**。
- 第二台手机 `scan` 同一张票 → `1075`，桌面继续显示「已扫码」，不会被换账号。

---

## 5. 数据模型

### 5.1 建表（`db/schema.js` 的 `initDatabase()`）

```sql
CREATE TABLE IF NOT EXISTS qr_login_tickets (
  ticket_hash      TEXT PRIMARY KEY,   -- sha256(ticket) hex，明文只出现在二维码里
  poll_token_hash  TEXT NOT NULL,      -- sha256(pollToken)，明文只回给发起方
  scan_token_hash  TEXT,               -- sha256(scanToken)，第一次 scan 时写入
  status           TEXT NOT NULL DEFAULT 'pending',
                                       -- pending | scanned | confirmed | canceled
  user_sub         INTEGER,            -- confirm 时写入
  scope            TEXT NOT NULL DEFAULT 'trusted',  -- trusted | public
  client_hint      TEXT NOT NULL DEFAULT '',         -- 展示给手机的「哪个站点在请求登录」
  app_id           TEXT NOT NULL DEFAULT '',
  ua_hint          TEXT NOT NULL DEFAULT '',         -- 桌面 UA 前 120 字符
  created_at       INTEGER NOT NULL,
  scanned_at       INTEGER,
  confirmed_at     INTEGER,
  expires_at       INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_qr_tickets_exp ON qr_login_tickets(expires_at);
```

### 5.2 关键设计

| 决定 | 原因 |
|---|---|
| 主键 `ticket_hash`，不存明文 | 备份/导出泄露时票据不能直接复用；等值查询不影响索引 |
| `pollToken` 只回创建方 | 二维码里没有它，截图/旁观者拿到 ticket 也轮询不了 |
| `scanToken` 第一次 `scan` 时绑定 | 防止「第二台手机重新扫同一张码并确认」，也给了确认页一个稳定凭据（`sessionStorage` 可重开） |
| `scope` 落在票上 | confirm 时记录，poll 时决定 refresh TTL 与 Cookie maxAge |
| 消费即删行 | 用完即弃；重复 poll 返回 `1073`（已失效），前端本来也停止轮询了 |

### 5.3 生命周期与清理

| 时机 | 动作 |
|---|---|
| `poll` 成功 | `DELETE ... WHERE ticket_hash=? AND poll_token_hash=? AND status='confirmed' AND expires_at>?`，`meta.changes===1` 才算抢到 |
| 手机取消 / 桌面取消 | 置 `canceled`，**保留行**，让桌面轮询能读到并提示 |
| 过期 | 不主动写；`poll` 按 `expires_at` 返回 `1074` |
| 定时任务 | `cleanExpiredQrTickets()` 删除 `expires_at < now - 300`（保留 5 分钟排障窗口） |

```js
// services/account/qr-login.js
export async function cleanExpiredQrTickets(db) {
  const cutoff = Math.floor(Date.now() / 1000) - 300;
  await db
    .prepare("DELETE FROM qr_login_tickets WHERE expires_at < ?")
    .bind(cutoff)
    .run();
}
```

`src/index.js` 的 `scheduled()` 里加一行，和现有的 `cleanExpiredKv` / `cleanExpiredPsp` /
`cleanExpiredReverseVerifications` 并列。

---

## 6. 接口契约

**统一前缀 `/api/ayonline/qr/*`，全部走 appId + SDK 版本闸门。**
确认页由 webpack 构建，`X-App-Id` 用构建期常量：值来自 `api-web-sdk/ay-account/.env` 的
`QR_PAGE_APP_ID`（独立 id，例如 `ayaccountqr_1701`），由 `DefinePlugin` 注入 `__AY_QR_APP_ID__`，
不在源码/构建配置里写死。**该 id 必须加入 `ALLOWED_APP_IDS`**，否则确认页请求会被闸门拒绝（1019）。

**统一约定**：全部 `POST`、参数只走 JSON body、票据不进 URL（二维码里的 `#t=` 除外，
fragment 不会发给服务端）；路径只在一处定义（`shared/config/api.js` 的 `API.QR`），
iframe、host、确认页三方共用。

### 6.1 `POST /api/ayonline/qr/create`

```json
// 请求
{ "hint": "chat.undz.cn" }

// 响应
{
  "ticket": "9f2c…32hex",
  "pollToken": "b71e…64hex",
  "qrImage": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0i…",
  "qrUrl": "https://online.undz.cn/lib/ay-account/qr.html#t=9f2c…",
  "expiresAt": 1767225600,
  "expiresIn": 120,
  "pollInterval": 2000
}
```

- `ticket` 16 字节随机 hex；`pollToken` 32 字节随机 hex，**只在这个响应里出现**。
- `qrImage` 直接就是可用的 data URL（见 §7）。
- `hint` 只作展示兜底，服务端优先用 `Origin` 主机名。
- 限流：`qr_limiter`，key = `qr:create:<ip>`。

### 6.2 `POST /api/ayonline/qr/scan`（确认页打开时立即调用）

```json
// 请求（sessionStorage 里有旧 scanToken 时也带上，用于同一台手机重开）
{ "ticket": "9f2c…", "scanToken": "可选" }

// 响应
{
  "valid": true,
  "status": "scanned",
  "clientHint": "chat.undz.cn",
  "expiresIn": 96,
  "scanToken": "a37d…64hex"
}
```

服务端逻辑：

1. 查票：不存在 `1073`、过期 `1074`、`canceled` `1077`；
2. 若 `scan_token_hash` 为空 → 生成 `scanToken`，`UPDATE ... SET status='scanned', scanned_at=?, scan_token_hash=? WHERE ticket_hash=? AND status IN ('pending','scanned') AND scan_token_hash IS NULL`；
3. 若已有 `scan_token_hash`：请求里的 `scanToken` 哈希一致 → 幂等返回（同一台手机刷新/重开）；不一致 → `1075`（**其他设备已扫**）；
4. 只返回票据信息，不返回用户资料（用户资料由确认页用 `sdk.verify()` 自己拿）。

### 6.3 `POST /api/ayonline/qr/poll`

```json
// 请求
{ "ticket": "9f2c…", "pollToken": "b71e…" }

// 未完成
{ "status": "pending" }
{ "status": "scanned" }

// 成功（同响应写 Cookie，并删除票据行）
{
  "status": "confirmed",
  "scope": "trusted",
  "user": { "sub": 42, "username": "alice", "email": "a***@qq.com", "avatar": "…" }
}
```

| 库内状态 | 返回 | HTTP |
|---|---|---|
| `pending` / `scanned` | `{ status }` | 200 |
| `confirmed` 且 `pollToken` 匹配 | 条件 `DELETE` → 签发 Cookie → `user` | 200 |
| 行不存在（已消费 / 被清理 / 从没存在） | `1073` | 400 |
| `canceled` | `1077` | 403 |
| 过期 | `1074` | 410 |

一次性保证：

```sql
DELETE FROM qr_login_tickets
 WHERE ticket_hash = ?
   AND poll_token_hash = ?
   AND status = 'confirmed'
   AND expires_at > ?;
-- meta.changes === 1 才算抢到
```

> 先删再签发：删除是唯一的胜负判定，签发失败最多让用户重扫，不会双发。
> `changes === 0` 时再查一次当前状态决定 `1073` / `1074` / `1077`，不要先查再改。

Cookie 写法照抄 `/login`（`new Headers(cors)` + `headers.append("Set-Cookie", …)`）：

```
domain=.undz.cn / path=/ / httpOnly / secure / sameSite=Lax
maxAge = scope === "public" ? REFRESH_TOKEN_TTL_PUBLIC : REFRESH_TOKEN_TTL
refresh token 的 KV TTL 同步用同一个值
```

### 6.4 `POST /api/ayonline/qr/confirm`

```json
// 请求
{ "ticket": "9f2c…", "scanToken": "a37d…", "action": "confirm", "scope": "trusted" }
// 或
{ "ticket": "9f2c…", "scanToken": "a37d…", "action": "cancel" }
```

```json
// 响应
{ "ok": true, "status": "confirmed", "clientHint": "chat.undz.cn", "scope": "trusted" }
```

服务端顺序（顺序即边界）：

1. `checkAuth(request, env)` → 未登录 `1076`；
2. 查 `online_users.banned` → `1017`（**防御性检查**：封禁用户一般登录不了，但 access token 有
   10 分钟窗口，签发前再查一次几乎零成本）；
3. 查票：不存在 `1073`、过期 `1074`、`canceled` `1077`、已被别的设备扫 `1075`（`scanToken` 不匹配）；
4. `action === "cancel"` → `UPDATE ... SET status='canceled' WHERE ... AND status IN ('pending','scanned')`；
5. `action === "confirm"` → 校验 `scope ∈ {trusted, public}`（非法值按 `public` 处理，宁短勿长），
   `UPDATE ... SET status='confirmed', user_sub=?, scope=?, confirmed_at=? WHERE ... AND status IN ('pending','scanned')`；
6. 只回 `ok/status/clientHint/scope`，不回任何用户资料。

### 6.5 `POST /api/ayonline/qr/cancel`（桌面侧）

```json
{ "ticket": "9f2c…", "pollToken": "b71e…" }
```

`pending|scanned → canceled`（保留行，让手机端看到「已取消」）。

已 `confirmed` 时**不做任何修改**，返回 `200 { "ok": true, "status": "confirmed" }` ——
此时登录已成立、桌面本来就在关窗，回 `1077` 只会让日志里多一堆假错误。
关闭弹窗、点「刷新二维码」、切回密码登录时调用，客户端对 cancel 的失败一律忽略。

---

## 7. 二维码：服务端出 SVG，base64 成 data URL

```js
// services/account/qr-login.js
import qr from "qr-image";

// qr-image 返回 Node 可读流；gateway 里有同样的收集逻辑（uniAPI.js 的 streamToBytes）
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

// Workers 没有 Buffer，别用 btoa(String.fromCharCode(...bytes))（大数组会爆栈）
export function bytesToBase64(bytes) {
  const TABLE =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    out += TABLE[b0 >> 2];
    out += TABLE[((b0 & 3) << 4) | ((b1 ?? 0) >> 4)];
    out += b1 === undefined ? "=" : TABLE[((b1 & 15) << 2) | ((b2 ?? 0) >> 6)];
    out += b2 === undefined ? "=" : TABLE[b2 & 63];
  }
  return out;
}

export async function renderQrImage(url) {
  const svg = qr.image(url, { type: "svg", ec_level: "M", margin: 1 });
  const bytes = await streamToBytes(svg);
  return `data:image/svg+xml;base64,${bytesToBase64(bytes)}`;
}
```

要点：

| 决定 | 原因 |
|---|---|
| base64 data URL，而不是裸 SVG 字符串 | JSON 里塞 SVG 要处理 `"`、`<`、`\n`、中文注释，手写转义迟早出错；base64 之后前端 `img.src = data.qrImage` 一行完事 |
| 服务端生成，不加前端 QR 库 | `qr-image` 已是 `api-worker` 依赖（gateway 在用），前端不涨体积 |
| 不走 `<img src="/api/ayonline/qr/png">` | `<img>` 带不了 `X-App-Id` / `X-SDK-VER`，会撞闸门；为一张图单开免闸门路由不值得 |
| 不反色、`ec_level: M`、`margin: 1` | 深色主题下仍是白底黑块（外层给白底圆角），反色会让大量扫码器失败 |
| 二维码内容 `…#t=<ticket>` | fragment 不进服务端日志、不进 `Referer`；确认页同时兼容 `?t=` 兜底 |

尺寸建议：`qrImage` 用 CSS 固定 220×220（移动端 180），**不要**按 DPR 放大 SVG 以外的位图。

---

## 8. SDK 改造

### 8.1 公开 API

```js
// 1) 弹窗，直接落在扫码页
account.login({ mode: "qr" });

// 2) 带两个开关
account.login({
  mode: "qr",
  hideQrEntry: true,     // 登录页不显示「扫码登录」入口（默认 false）
  allowQrFallback: false // 扫码页不提供「返回账号登录」（默认 true）
});

// 3) 纯扫码弹窗（锁死页面，不显示登录/注册 tab）
account.qrLogin({ only: "qr" });

// 4) 无 UI：宿主自己画二维码
const qr = await account.qrStart({ hint: location.host });
qr.qrImage;                 // 直接给 <img src>
qr.waitForLogin().then((user) => { ... });
await qr.stop();
```

- `login(config)` 不传 `mode` 时行为**完全不变**；`mode` 只新增 `"qr"` 一个值。
- `hideQrEntry` 只影响登录页入口，不影响 `login({ mode: "qr" })`。
- `allowQrFallback: false` 时扫码页隐藏「返回账号登录」，并锁 `state.lockedPage = "qr"`，
  用户只能关闭弹窗或等扫码完成。

### 8.2 与第三方登录的边界（本次重构重点）

| 维度 | 扫码登录 | 第三方登录 |
|---|---|---|
| 入口 | 登录页主按钮下的 `#qrEntry` | `#oauthExpand` 折叠面板里的 provider 列表 |
| 页面 | `#page-qr`（`pages.qr`） | `#page-oauth` / `#page-oauth-warning` |
| 模块 | `iframe/qr.js`（新文件） | `iframe/auth.js` 里的 `startOauth` / `handleProviderClick` |
| 消息 | `qrCreate` / `qrPoll` / `qrCancel` | `oauth_login` |
| 弹窗 | 无（二维码就在页面里） | `window.open` 第三方授权页 |
| 配置 | `hideQrEntry` / `allowQrFallback` | `hideOauthClient` |
| 文案 | `qr.*` | `oauth.*` |
| 失败模式 | 过期/重复扫/取消 | 上游 provider 失败、未绑定、无邮箱 |

**唯一共用**的是 `handleAuthSuccess("login", user)`（发 `loginSuccess` + 自动关窗）和
`issueSessionCookies()`（服务端签发）。这两个是「登录成功之后」的公共尾部，共用是合理的；
再往前一步都不共用。

### 8.3 开关放哪 + 移动端怎么移除

**位置**：登录页 `#loginSubmit` 之下、`#oauthExpand` 之上。

```html
<button type="submit" class="btn btn--primary" id="loginSubmit">…</button>

<!-- 新增：与第三方区完全分离 -->
<button type="button" class="btn btn--text" id="qrEntry" data-i18n="qr.entry">扫码登录</button>

<button type="button" class="oauth-expand" id="oauthExpand">…</button>
```

理由：

1. 扫码是「另一种登录方式」，和账号密码同级，应该在第一层可见；
2. 放进第三方面板会让人以为它需要外部服务（它不需要）；
3. 不新增第三个 tab：会牵动 `nav.login.bartf` / `nav.reg.bartf` 这类写死的度量，收益不值。

**移动端判定与移除**（初始化一次，之后不做任何恢复）：

```js
// iframe/utils.js
export function isPhoneUi() {
  if (!window.matchMedia) return false;
  // 与 sdk/modal.js 判断「移动端 sheet」用的是同一个断点，保证 UI 观感一致
  return window.matchMedia("(max-width: 720px)").matches;
}
```

```js
// iframe/init.js
export function init() {
  // 1. 先定能力，再读 query —— 顺序很重要：手机上带 tab=qr 打开要能降级
  state.qrEnabled = !isPhoneUi();
  readQuery();
  bindEvents();
  …
  // 2. 手机：直接摘掉入口，不隐藏、不恢复
  if (!state.qrEnabled) {
    if (dom.qrEntry) {
      dom.qrEntry.remove();
      dom.qrEntry = null;
    }
  }
}
```

```js
// iframe/init.js -> readQuery()
if (only === "qr" || tab === "qr") {
  if (state.qrEnabled) {
    /* 正常进入扫码页 */
  } else {
    setPageImmediate("login"); // 手机端降级到密码登录，不报错
  }
}
```

```js
// iframe/events.js
if (dom.qrEntry) dom.qrEntry.addEventListener("click", () => navigate("qr", "up"));
```

- **不用 CSS 控制**：`display:none` 会留下 DOM、留 `aria`、留事件，窗口一放大就可能被样式
  重新显示；`remove()` 之后无论如何都回不来（平板/桌面才会 `qrEnabled = true`）。
- 同一个 iframe 生命周期内不再判断第二次；宿主改窗口大小、旋转屏幕都不会恢复。
- `hideQrEntry`（宿主配置）在 `iframe/messages.js` 的 `applyConfig()` 里走同一个 `remove()`，
  和「手机端移除」互不依赖：任一条命中，入口就没了，且不会被之后的 config 消息加回来。
- 宿主侧同理由：`login({ mode: "qr" })` 在手机上打开 iframe 时，iframe 会按上面降级到密码登录，
  不会白屏。

### 8.4 host 侧（`src/sdk/`）

| 文件 | 改动 |
|---|---|
| `shared/config/api.js` | 新增 `API.QR = { CREATE, POLL, SCAN, CONFIRM, CANCEL }`，**唯一路径来源** |
| `sdk/urls.js` | `URLPATH.API` 从 `API.QR` 解构，不再重复写字面量 |
| `sdk/ay-account.js` | `login(config)` 支持 `config.mode`；新增 `qrLogin()` / `qrStart()` / `_qrCreate()` / `_qrPoll()` / `_qrCancel()` |
| `sdk/modal.js` | `initialMode` 支持 `"qr"`；`tab=qr`；`only` 允许 `"qr"`；`configWindow` 透传 `hideQrEntry` / `allowQrFallback` |
| `main.js` | 头部注释补 API |

`qrStart()` 骨架（轮询 2 秒，成功即停）：

```js
async qrStart(options = {}) {
  const created = await this._request(API.QR.CREATE, {
    method: "POST",
    body: { hint: String(options.hint || "").slice(0, 64) },
  });
  const { ticket, pollToken, pollInterval = 2000 } = created;

  let stopped = false;
  let timer = null;
  let rejectWait = null;

  const waitForLogin = new Promise((resolve, reject) => {
    rejectWait = reject;
    const poll = async () => {
      if (stopped) return;
      try {
        const data = await this._request(API.QR.POLL, {
          method: "POST",
          body: { ticket, pollToken },
        });
        if (data.status === "confirmed" && data.user) {
          stopped = true;
          clearTimeout(timer);
          resolve({ action: "login", success: true, code: 200, user: data.user });
          return;
        }
      } catch (err) {
        stopped = true;
        clearTimeout(timer);
        reject(err);
        return;
      }
      timer = setTimeout(poll, pollInterval);
    };
    timer = setTimeout(poll, pollInterval);
  });

  return {
    ...created,
    waitForLogin,
    async stop() {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      await this._request(API.QR.CANCEL, {
        method: "POST",
        body: { ticket, pollToken },
      }).catch(() => {});
      const err = new Error(this._t("qr.canceled"));
      err.error_code = 1077;
      rejectWait(err); // Promise 只会结算一次：成功后再 stop 是 no-op
    },
  };
}
```

### 8.5 iframe 侧（`src/iframe/`）

| 文件 | 改动 |
|---|---|
| `state.js` | `qrEnabled`、`qrTicket`、`qrPollToken`、`qrScanToken`、`qrStatus`、`qrTimer`、`qrCountdownTimer`、`qrExpiresAt` |
| `dom.js` | `#page-qr`、`#qrImage`、`#qrMask`、`#qrStatus`、`#qrCountdown`、`#qrRefresh`、`#qrBack`、`#qrEntry` |
| `utils.js` | `isPhoneUi()` |
| `navigation.js` | `pages.qr`；`updateChrome()` 对 `qr` 去掉 tab 选中态 |
| `qr.js` | **新文件**：`startQr()` / `pollQrOnce()` / `stopQr()` / `refreshQr()` / `setQrStatus()`；`allowQrFallback: false` 时隐藏 `#qrBack` 并锁 `lockedPage = "qr"` |
| `events.js` | 绑 `#qrEntry`（login → qr，`up`）、`#qrBack`（qr → login，`down`）、`#qrRefresh` |
| `api.js` / `constants.js` | 从 `shared/config/api.js` 取 `API.QR` |
| `i18n/*.js` | `qr.*`（§11.2） |
| `login.css` | `.qr-*`（白底二维码、绿色勾遮罩、倒计时） |

登录页结构（`#page-qr`）：

```html
<section class="page" id="page-qr" data-page="qr" role="region" aria-label="扫码登录">
  <div class="qr-page">
    <p class="page-subtitle" data-i18n="qr.subtitle">用手机扫码登录</p>

    <div class="qr-figure">
      <img id="qrImage" alt="登录二维码" />
      <!-- 已扫码遮罩：绿色勾 + 提示，防止第二台手机再扫 -->
      <div class="qr-mask" id="qrMask" hidden>
        <svg class="qr-mask__check" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/>
          <path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" stroke-width="4"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="qr-mask__text" data-i18n="qr.scanned">已扫码，请在手机上确认登录</span>
      </div>
    </div>

    <p class="qr-status" id="qrStatus" aria-live="polite" data-i18n="qr.waiting">等待扫码…</p>
    <p class="md-hint" id="qrCountdown"></p>
    <button type="button" class="btn btn--ghost" id="qrRefresh" data-i18n="qr.refresh">刷新二维码</button>
    <button type="button" class="btn btn--text" id="qrBack" data-i18n="qr.back">返回账号登录</button>
  </div>
</section>
```

轮询只在「未完成」时继续，`scanned` 时只更新遮罩、不打断：

```js
export async function pollQrOnce() {
  if (!state.qrTicket || state.busy) return;
  try {
    const data = state.config.inline
      ? await parentRequest("qrPoll", { ticket: state.qrTicket, pollToken: state.qrPollToken })
      : await apiRequest(API.QR.POLL, {
          method: "POST",
          body: { ticket: state.qrTicket, pollToken: state.qrPollToken },
        });

    if (data.status === "scanned") {
      // 绿色勾遮罩 + 「已扫码，请在手机上确认登录」；遮罩本身也挡住扫码框
      dom.qrMask.hidden = false;
      setQrStatus("scanned");
    } else if (data.status === "confirmed" && data.user) {
      stopQr();
      handleAuthSuccess("login", data); // 走现成的成功尾部：提示 + loginSuccess + 自动关窗
      return;
    }
    state.qrTimer = setTimeout(pollQrOnce, 2000);
  } catch (err) {
    stopQr();
    if (err.error_code === 1077) setQrStatus("canceled");
    else if (err.error_code === 1074) setQrStatus("expired");
    else setQrStatus("error", err.message);
  }
}
```

> `handleAuthSuccess` 里已经有 `toast.success` + `loginSuccess` + `autoClose`，扫码成功直接复用；
> 不要另写一份「登录成功后关窗」的逻辑。

### 8.6 消息协议增补（inline 模式）

复用 `parentRequest()` 的 messageId 机制，不引入新东西：

| 方向 | action | 载荷 |
|---|---|---|
| iframe → host | `qrCreate` | `{ messageId, hint }` |
| iframe → host | `qrPoll` | `{ messageId, ticket, pollToken }` |
| iframe → host | `qrCancel` | `{ messageId, ticket, pollToken }` |
| host → iframe | `qrCreateSuccess` / `qrCreateFailure` | `{ messageId, data }` / `{ messageId, message, code }` |
| host → iframe | `qrPollSuccess` / `qrPollFailure` | 同上 |
| host → iframe | `qrCancelSuccess` / `qrCancelFailure` | 同上 |

`iframe/messages.js` 加 `resolveParent(...)` 分支，`sdk/modal.js` 加对应 `case` 调
`sdk._qrCreate / _qrPoll / _qrCancel`。

### 8.7 构建（webpack 统一填充）

```js
// webpack.config.cjs
entry: {
  main: "./src/main.js",
  login: "./src/login.js",
  qr: "./src/qr.js",          // 新增：手机确认页（含 SDK）
},
plugins: [
  new webpack.DefinePlugin({
    __AY_VERSION__: JSON.stringify(pkg.version),
    __AY_PRODUCE__: JSON.stringify(isProd),
    __AY_QR_APP_ID__: JSON.stringify(QR_PAGE_APP_ID), // 来自 .env，缺失时构建直接失败
  }),
  new CopyPlugin({
    patterns: [
      …,
      { from: "src/qr.html", to: "qr.html" },
      { from: "src/qr.css", to: "qr.css" },
    ],
  }),
],
```

`qr.html` 用和 `login.html` 一样的「先 min 后回退源码」加载方式，避免 HTML 也要被处理：

```html
<script type="module">
  try { await import("./qr.min.js"); }
  catch { await import("./qr.js"); }
</script>
```

- `qr.js` 直接 `import { AyAccount } from "./sdk/ay-account.js"`，确认页自带一份 SDK（
  约 30 KB 未压缩），换取「不用管 `?v=` 参数、和主 SDK 同版本」。
- `appId` 来自 `.env` 的 `QR_PAGE_APP_ID`（webpack 构建期读取并校验，缺失直接报错），
  API 路径来自 `shared/config/api.js`，版本号来自 `package.json` —— **源码与构建配置里没有硬编码字面量**。
- 产物同步：`dist` → `api-vue/public/lib/ay-account/` 与 `api-assets/lib/ay-account/` 两份，
  含 `qr.html` / `qr.js` / `qr.min.js` / `qr.css`。

---

## 9. 手机确认页（`/lib/ay-account/qr.html`）

### 9.1 形态与加载

- 路径：`https://online.undz.cn/lib/ay-account/qr.html#t=<ticket>`。
- 放在 `lib/ay-account/` 下（和 `login.html` 同级）而不是 `/qr/`：相对引用
  `./qr.js`、`./qr.css` 直接可用，不需要给 assets 加目录、也不需要 Worker 重写路径；
  即使以后想加 `qr.undz.cn` 之类的短域名，也只是加一条转发。
- 头信息：`<meta name="robots" content="noindex">`、`<meta name="referrer" content="no-referrer">`、
  响应 `Cache-Control: no-store`。
- **不再用 `redirect` 参数**：确认页自己装 SDK，自己处理「没登录 → 登录 → 回来确认」。

### 9.2 流程（页面内闭环）

```
打开 /lib/ay-account/qr.html#t=…
  ├ 读 hash 的 t（没有就退回 ?t=）；history.replaceState 去掉地址栏里的票
  ├ const sdk = new AyAccount({ appId: __AY_QR_APP_ID__ })
  ├ POST /api/ayonline/qr/scan { ticket, scanToken? }
  │     → { status, clientHint, expiresIn, scanToken }
  │     └ sessionStorage.setItem(`qr:scan:${ticket}`, scanToken)
  ├ await sdk.verify()
  │     ├ valid   → 直接进「确认面板」
  │     └ invalid → await sdk.login()        ← 弹窗登录（手机上是底部 sheet）
  │                  ├ 返回 user → 进确认面板
  │                  └ 返回 null → await sdk.verify() 再确认一次；仍无 → 显示「请先登录」
  ├ 选择「私人设备 / 公共设备」（默认私人）
  └ 点「确认登录」→ POST /api/ayonline/qr/confirm { ticket, scanToken, action, scope }
        ├ 成功 → 「已确认，请回到电脑继续」
        └ 1075 → 「该二维码已被其他设备扫描」
```

要点：

- `sdk.login()` 返回的 `user` 就是最终结果，不需要额外接口；`verify()` 作为兜底（用户手动登录过、
  或页面被重开）。两者都拿不到才提示「请先登录」。
- 页面自己的两个 `fetch`（scan / confirm）用构建期常量拼头：
  `X-App-Id: __AY_QR_APP_ID__`、`X-SDK-VER: VERSION`（`VERSION` 从 `shared/config/version.js` 导入），
  不手写版本字符串。
- 不新增 `login.html` 的 `redirect` 支持 —— 少一个开放重定向面。
- `scanToken` 存 `sessionStorage`（按 ticket 分键）：同一台手机刷新/重开仍是同一个 token，
  换手机则被 `1075` 挡住。
- 页面文案全部 `textContent` 渲染（`clientHint` 服务端已截断 64 字符），不拼 HTML。
- 电脑上打开这个页面 → 显示「请在电脑上打开登录页」，不做任何请求。

### 9.3 私人 / 公共设备

| 选项 | `scope` | refresh 有效期 | 适用 |
|---|---|---|---|
| 私人设备（默认） | `trusted` | 30 天（`REFRESH_TOKEN_TTL`） | 自己的电脑 |
| 公共设备 | `public` | **15 天（`REFRESH_TOKEN_TTL_PUBLIC` = 普通的一半）** | 网吧、图书馆、公司共用机 |

```js
// services/account/config.js
const REFRESH_TOKEN_TTL_PUBLIC = 60 * 60 * 24 * 15; // 公共环境：普通 refresh token 的一半
```

- 选择结果随 `confirm` 上传，落在票据 `scope` 上；`poll` 签发时用它决定 KV TTL 与两个 Cookie 的 `maxAge`。
- 非法/缺失值一律按 `public` 处理（宁短勿长），不额外报错。
- 文案要写清楚代价，别只写「公共/私人」：`公共设备登录后 15 天需要重新验证`。

---

## 10. 安全设计

### 10.1 威胁与对策

| 威胁 | 场景 | 对策 |
|---|---|---|
| QRLJacking | 攻击者把自己的二维码发给受害者扫，受害者桌面登进攻击者账号 | 120s TTL + `pollToken` 绑定发起方 + 确认页明确展示「站点 + 账号 + 是否公共设备」 |
| 第二台手机抢确认 | 二维码被第二个人扫到 | `scanToken` 首次扫描即绑定，换设备 `1075`；桌面在二维码上盖绿色勾提示「已扫码」 |
| 票据被穷举 | 暴力试 ticket | 128 bit 随机；`1073` 不区分「不存在/不匹配」；限流 |
| 轮询被抢 | 别人拿到 ticket 抢先 poll | poll 必须带 `pollToken`（二维码里没有） |
| 重放 | 同一张票消费两次 | 条件 `DELETE` + `meta.changes`，赢家唯一；行删掉后重复 poll 只会拿到 `1073` |
| 跨站伪造 | 恶意站点调 create/confirm | CORS 白名单 + `SameSite=Lax`（跨站 POST 不带 Cookie）+ `confirm` 校验 Origin |
| 封禁账号 | 封禁用户确认 | `confirm` 与 `poll` 都查 `banned`（防御性：token 有 10 分钟窗口） |
| 日志泄露 | ticket / pollToken / scanToken 进日志 | 全 POST；二维码走 `#fragment`；`console.*` 不打这三个值 |
| XSS 偷 token | 宿主页被注入 | 只能消费自己创建的票，等价于已有能力，不扩权 |
| 刷接口 | create/poll 打爆 | 两个限流 binding（§10.2） |
| 公共电脑长会话 | 用户在网吧登录 | `scope=public` → refresh 减半，Cookie `maxAge` 同步 |

### 10.2 限流数值（新增两个 binding）

```toml
[[ratelimits]]
name = "qr_limiter"
namespace_id = "1003"
  [ratelimits.simple]
  limit = 30
  period = 60

[[ratelimits]]
name = "qr_poll_limiter"
namespace_id = "1004"
  [ratelimits.simple]
  limit = 60
  period = 60
```

| 端点 | binding | key | 依据 |
|---|---|---|---|
| `create` | `qr_limiter`（30/60s） | `qr:create:<ip>` | 正常人一分钟登录不了 30 次；NAT 出口也能容纳 |
| `scan` | `qr_limiter`（30/60s） | `qr:scan:<ip>` | 页面打开一次一条，刷新算一次 |
| `confirm` | `qr_limiter`（30/60s） | `qr:confirm:<sub>` | 防脚本替人确认 |
| `poll` | `qr_poll_limiter`（60/60s） | `qr:poll:<ip>:<ticket 前 8 位>` | 2 秒一次 = 30/分钟，留 2 倍余量 |
| `cancel` | 不限流 | — | 幂等且必须能调 |

写法照抄 `console/routes/feedback.js`：`if (env.qr_limiter) { const { success } = await env.qr_limiter.limit({ key }); … }`
（`if` 判空是为了 `wrangler dev` 本地没有 binding 时也能跑）。

---

## 11. 错误码与文案

### 11.1 错误码（1073–1078）

| 号 | 常量 | HTTP | 含义 | 前端处理 |
|---|---|---|---|---|
| 1073 | `QR_TICKET_INVALID` | 400 | 票据不存在 / 已消费 / `pollToken` 不匹配 | 「二维码已失效，请刷新」 |
| 1074 | `QR_TICKET_EXPIRED` | 410 | 过期 | 「二维码已过期」+ 刷新按钮 |
| 1075 | `QR_ALREADY_SCANNED` | 409 | 已被其他设备扫描 | 「该二维码已被其他设备扫描」 |
| 1076 | `QR_NOT_LOGGED_IN` | 401 | 确认时未登录 | 页面直接拉起 `sdk.login()` |
| 1077 | `QR_CANCELED` | 403 | 手机 / 桌面取消 | 「已取消登录」 |
| 1078 | `QR_RATE_LIMITED` | 429 | 频率超限 | 「操作太频繁，请稍后再试」 |

没有 `QR_DISABLED`（不做灰度）。`ERROR_CODES` / `ERROR_MESSAGES` / `ERROR_STATUS` 与文件头
「已用号」注释同步更新（只增不改）。

### 11.2 i18n（`qr.*` 独立命名空间）

```
qr.entry            扫码登录
qr.subtitle         用手机扫码登录
qr.waiting          等待扫码…
qr.scanned          已扫码，请在手机上确认登录
qr.expired          二维码已过期
qr.canceled         已取消登录
qr.refresh          刷新二维码
qr.back             返回账号登录
qr.alreadyScanned   该二维码已被其他设备扫描
qr.hint             打开手机相机扫描二维码
qr.countdown        {n} 秒后失效
qr.confirm.title    确认登录
qr.confirm.desc     请确认下方信息，登录后这台设备将保持登录状态
qr.confirm.site     {site} 请求登录
qr.confirm.device   设备：{ua}
qr.scope.title      这台设备是？
qr.scope.trusted    私人设备（保持 30 天）
qr.scope.public     公共设备（15 天后需重新验证）
qr.confirm.ok       确认登录
qr.confirm.cancel   取消
qr.confirm.done     已确认，请回到电脑继续
qr.login.first      请先登录 AyAccount，再回来确认
error.1073 … error.1078
```

`qr.confirm.*` / `qr.scope.*` 只给确认页用；确认页有自己的一份小字典（三种语言，约 20 行），
不引 i18n 框架。

---

## 12. 兼容、部署与回滚

| 项 | 做法 |
|---|---|
| 老 SDK | 不调新接口，`login()` 行为零变化 |
| 新 SDK + 旧后端 | `create` 404/500 → 扫码页显示「暂不可用」并自动切回密码登录，不白屏 |
| 部署顺序 | **先后端**（新端点空转），**再**同步静态资源与 SDK 3.3.0；没有开关，靠顺序控制 |
| 产物一致性 | `wrangler.toml` 的 assets 目录是 `../api-assets`，`api-vue/public` 只是构建源；两边必须同时更新，否则线上还是旧 `login.js` |
| 回滚 | 静态资源退回上一版即可（后端新端点不影响旧逻辑）；D1 里的票据表留着无害 |
| 缓存 | `login.html` 脚本带 `?v=<VERSION>`；`main.js` 由宿主自己带 `?v=` |

---

## 13. 改动清单

### 13.1 后端（`api-worker/`）

| 文件 | 改动 |
|---|---|
| `src/services/account/db/schema.js` | 新增 `qr_login_tickets` + 过期索引 |
| `src/services/account/config.js` | `QR_TICKET_TTL = 120`、`QR_POLL_INTERVAL = 2000`、`REFRESH_TOKEN_TTL_PUBLIC = 15d`、可选 `APP_LABELS` |
| `src/services/account/qr-login.js` | **新增**：票据生成/哈希、状态流转、`renderQrImage()`、`bytesToBase64()`、`issueSessionCookiesByScope()` |
| `src/services/account/routes/account-qr.js` | **新增**：`create` / `poll` / `scan` / `confirm` / `cancel` |
| `src/services/account/routes/account-api.js` | `ROUTES` 加 `handleQrRoutes` |
| `src/services/account/routes/account-session.js` | 把 `/login` 的签发段抽成 `issueSessionCookies()`（可选重构；先复制、后收敛） |
| `src/shared/error-codes.js` | 1073–1078 + 消息 + 状态码 + 已用号注释 |
| `src/index.js` | `scheduled()` 加 `cleanExpiredQrTickets(env.db)` |
| `wrangler.toml` | `qr_limiter` / `qr_poll_limiter` 两个 binding；`ALLOWED_APP_IDS` 加入 `ayaccountqr_1701`（确认页 appId） |
| `README.md` | 环境变量/限流表补两行 |

### 13.2 SDK（`api-web-sdk/ay-account/`）

| 文件 | 改动 |
|---|---|
| `package.json` | `3.2.2` → `3.3.0` |
| `.env` | **新增**：`QR_PAGE_APP_ID`（确认页独有 appId，`.env` 已被 gitignore） |
| `webpack.config.cjs` | 读取 `.env`、校验 `QR_PAGE_APP_ID`、`qr` entry、`__AY_QR_APP_ID__`、`CopyPlugin` |
| `src/shared/config/api.js` | `API.QR`（路径唯一来源） |
| `src/sdk/urls.js` | 从 `API.QR` 取路径 |
| `src/sdk/ay-account.js` | `login` 的 `mode`、`hideQrEntry`、`allowQrFallback`；`qrLogin` / `qrStart` / `_qr*` |
| `src/sdk/modal.js` | `initialMode` 支持 `qr`；`tab=qr`；`only=qr`；配置透传 |
| `src/main.js` | 头部 API 注释 |
| `src/iframe/state.js` `dom.js` `navigation.js` `events.js` `utils.js` `api.js` `constants.js` `messages.js` | 见 §8.5 / §8.6 |
| `src/iframe/qr.js` | **新增**：扫码页全部逻辑（与 `auth.js` 解耦） |
| `src/iframe/init.js` | `qrEnabled` + 手机端 `remove()`（§8.3） |
| `src/login.html` `src/login.css` | `#page-qr`、`#qrEntry`、`.qr-*` |
| `src/shared/i18n/{zh-cn,zh-hk,en-us}.js` | `qr.*` + `error.1073..1078` |
| `src/qr.html` `src/qr.js` `src/qr.css` | **新增**：手机确认页（自带 SDK） |
| `README.md` | 公开 API、`.env` 与文件表补扫码 |

### 13.3 产物与文档

| 路径 | 说明 |
|---|---|
| `api-web-sdk/ay-account/dist/*` | `webpack --mode production` |
| `api-vue/public/lib/ay-account/*` | 同步一份 |
| `api-assets/lib/ay-account/*` | 同步一份（线上真正提供的目录），含 `qr.html` / `qr.min.js` / `qr.css` |
| `docs/account.md` | 端点表补 `/api/ayonline/qr/*`，数据表补 `qr_login_tickets`，配置段补公共 TTL |
| `docs/README.md` | 索引已含本文，无需改 |

---

## 14. 测试计划

### 14.1 状态机与并发

| 用例 | 期望 |
|---|---|
| 两个 poll 同时打 `confirmed` 票 | 只有一个 `changes===1` 拿到 Cookie，另一个 `1073` |
| confirm 与 cancel 并发 | 只有一个成功，另一个按当前状态回错 |
| 过期票 confirm / poll | `1074`，无写入 |
| `pollToken` 错一位 | `1073` |
| 第二台手机 scan | `1075`，桌面仍显示「已扫码」 |
| 同一手机重开（sessionStorage 有 token） | 幂等成功，不返回 `1075` |
| 封禁用户 confirm | `1017`，票保持 `scanned` |
| 同一 IP 31 次 create（60 秒内） | 第 31 次 `1078` |
| poll 61 次/分钟 | 第 61 次 `1078` |

### 14.2 端到端

| # | 场景 | 通过标准 |
|---|---|---|
| 1 | 桌面全屏扫码 | 2s 内登录，`login()` resolve `user`，自动关窗 |
| 2 | 内嵌容器扫码 | 不跳页，宿主拿到 user |
| 3 | 手机未登录扫码 | 页面内 `sdk.login()` 登录，返回后直接可确认 |
| 4 | 二维码过期 | 显示「已过期」+ 刷新可用 |
| 5 | 手机取消 | 桌面「已取消」，回密码登录 |
| 6 | 扫码后桌面盖绿勾 | 遮罩出现、文案正确、轮询继续 |
| 7 | 公共设备 | Cookie `maxAge` 与 KV TTL 都是 15 天 |
| 8 | 手机打开登录弹窗 | **没有**「扫码登录」入口，且窗口放大也不出现 |
| 9 | 平板（768+） | 有扫码入口 |
| 10 | `hideQrEntry: true` | 登录页无入口；`login({mode:"qr"})` 仍可用 |
| 11 | `allowQrFallback: false` | 扫码页无「返回账号登录」，`only=qr` 锁页 |
| 12 | 老 SDK 3.2.2 | 全流程不变 |
| 13 | 关掉弹窗再开 | 旧票被 cancel，无重复定时器 |

### 14.3 安全与回归

- 不带 `X-App-Id` 调 `create` / `scan` / `confirm` → `1019`。
- 伪造 Origin 调 `confirm` → 403；不带 Cookie 调 `confirm` → `1076`。
- CF 日志里搜不到 `t=` / `pollToken` / `scanToken` 明文。
- 回归：密码登录、注册（邮箱 + 反向邮件）、GitHub 登录、`device-count`、`revoke-all-devices`。
- Playwright 跑全屏 + 内嵌两条链路（可选发版门禁）。

---

## 15. 上线与验收

1. `POST /api/ayonline/init` 建表（幂等）。
2. 部署后端（新端点此时无人调用，可先观察 5 分钟）。
3. `webpack --mode production` → 同步 `dist` 到 `api-vue/public/lib/ay-account` 与
   `api-assets/lib/ay-account`（含 `qr/`），部署静态资源。
4. 冒烟：账号中心登录页 → 扫码登录 → 手机确认 → 桌面登录；再测一次公共设备。
5. 观测：
   - `create` 成功率、429 占比；
   - `pending → scanned` 转化率（太低 = 扫码入口没被发现或二维码渲染问题）；
   - `scanned → confirmed` 转化率（太低 = 手机端登录/确认页有问题）；
   - 1075 计数（非零说明有人重复扫码，属预期但值得看趋势）；
   - 扫码到确认 p95（应 < 40s）。
6. 回滚：静态资源回退上一版；后端接口留着不影响旧逻辑。

---

## 16. 已知取舍与后续

| 取舍 | 说明 | 后续 |
|---|---|---|
| 单段式消费 | poll 拿到 `confirmed` 即发 Cookie | 需要更强时改成两段：先回 `confirmed + user`，前端展示 1.5s 允许「不是我」，再调 `qr/consume` |
| 无原生 App 深链 | 二维码是普通 URL | App 支持 Universal Link 后，`scan` 按 UA 返回 `ayaccount://qr?t=…`，二维码内容不变 |
| 2 秒轮询 | 够用 | 要秒级就把 poll 结果推到 relay 的 WebSocket，契约不变 |
| 第三方 Cookie 限制 | 全屏模式在跨站宿主写 `.undz.cn` Cookie，与密码登录同风险 | 浏览器彻底禁 3PC 时，全屏也改 inline 代理（既有架构债） |
| 设备列表不区分来源 | 扫码也会多一条 refresh token | `storeRefreshToken` 的 KV 值加 `via: "qr"` / `scope`，设备页就能标注 |
| 确认页自带 SDK（约 30 KB） | 不与主页面共享缓存 | 可接受；换来版本一致、零参数 |

---

## 附录：一次完整往返（联调脚本）

```bash
APP='ayaccountqr_1701'
VER='3.3.0'
API='https://online.undz.cn/api/ayonline/qr'

# 1) 创建
curl -sS $API/create -H 'Content-Type: application/json' \
  -H "X-App-Id: $APP" -H "X-SDK-VER: $VER" -d '{"hint":"chat.undz.cn"}'
# → {"ticket":"…","pollToken":"…","qrImage":"data:image/svg+xml;base64,…",…}

# 2) 手机打开确认页：scan（会下发 scanToken）
curl -sS $API/scan -H 'Content-Type: application/json' \
  -H "X-App-Id: $APP" -H "X-SDK-VER: $VER" -d '{"ticket":"<ticket>"}'
# → {"valid":true,"status":"scanned","clientHint":"chat.undz.cn","scanToken":"…"}

# 3) 桌面轮询
curl -sS $API/poll -H 'Content-Type: application/json' \
  -H "X-App-Id: $APP" -H "X-SDK-VER: $VER" \
  -d '{"ticket":"<ticket>","pollToken":"<pollToken>"}'
# → {"status":"scanned"}

# 4) 手机确认（带自己的会话 Cookie + 公共设备）
curl -sS $API/confirm -H 'Content-Type: application/json' -H 'Origin: https://online.undz.cn' \
  -H "X-App-Id: $APP" -H "X-SDK-VER: $VER" \
  -b 'access_token=<手机端 token>' \
  -d '{"ticket":"<ticket>","scanToken":"<scanToken>","action":"confirm","scope":"public"}'

# 5) 再轮询：拿 Cookie，票据行已被删除
curl -sS -i $API/poll -H 'Content-Type: application/json' \
  -H "X-App-Id: $APP" -H "X-SDK-VER: $VER" \
  -d '{"ticket":"<ticket>","pollToken":"<pollToken>"}'
# → 200 + 两条 Set-Cookie(maxAge=1296000) + {"status":"confirmed","scope":"public","user":{…}}
```
