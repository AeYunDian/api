# AyAccount SDK · `public/lib/ay-account`

A self-contained Material Design 3 login surface for AyAccount.
The surface uses MD3 color / type / shape / elevation / state tokens, with
logical CSS properties (`inline-start` / `inline-end`) throughout.

## Files

Open `/lib/ay-account/demo.html` for a ready-to-run playground.

| File                                    | Purpose                                                              |
| --------------------------------------- | -------------------------------------------------------------------- |
| `main.js`                               | Host SDK. Drop-in replacement for `account-sdk.js`; same public API. |
| `main.min.js`                           | Minified host SDK (no source map).                                   |
| `login.min.js`                          | Minified iframe script (no source map).                              |
| `build-min.mjs` / `build-min.bat`       | One-command regeneration of both min files.                          |
| `demo.html`                             | Simple demo page for fullscreen / inline / theme / language / toast. |
| `login.html`                            | The iframe login surface (inline + fullscreen, one responsive UI).   |
| `qr.html` / `qr.js` / `qr.css`           | Mobile QR confirmation page (`/lib/ay-account/qr.html#t=...`).       |
| `login.js`                              | The only UI script for `login.html` (strict mode, local toast).      |
| `login.css`                             | MD3 design tokens + login/register/third-party pages.                |
| `header-title.css` / `header-title.js`  | Original brand letter-wave effect.                                   |
| `toast.css`                             | Original toast visual rules (logical properties only).               |
| `toast-loading.svg` / `toast-error.svg` | Toast icons used by the iframe surface.                              |

## Usage (same API as before)

```html
<script src="https://online.undz.cn/lib/ay-account/main.js?v=3.2.2"></script>
<script>
    "use strict";
    const account = new AyAccount({ appId: "your_app_id" });

    // Fullscreen iframe overlay
    account.login().then((result) => {
        // result.user on success, null when closed
    });

    // Embedded (host container)
    account.login({
        container: "#login-slot",
        minHeight: "620px",
        theme: "dark", // "auto" | "light" | "dark" (default auto)
        hideOauthClient: false,
        hideClose: false,
    });
</script>
```

`register(config)`, `logout()`, `verify()`, `refresh()`, `changePassword(old, new)`,
`updateI18n()`, `changeLanguage()`, `close()` and `window.createAyAccount()` keep
their previous behaviour. Extra optional fields: `theme`, `lang`, `autoClose`,
`zIndex`, `height`, `only` (`"login"` / `"register"` / `"qr"`), `hideFaq`, `hideSwitch`,
`scrim` (set `false` for a fully transparent desktop backdrop), `enter`
(`"next" | "back" | "up" | "down" | "none"`, or `{ mobile, desktop }`;
default `"back"`) and `fill` (embedded containers default to `true`;
fullscreen defaults to `false`).

## QR sign-in (3.3.0)

QR sign-in is its own login method, independent from the OAuth providers:

```js
// fullscreen, lands on the QR page
account.login({ mode: "qr" });

// QR-only surface (no login/register tabs)
account.qrLogin();

// headless: render the QR yourself
const qr = await account.qrStart({ hint: location.host });
img.src = qr.qrImage;              // SVG data URL
const user = await qr.waitForLogin();
```

| Option | Default | Meaning |
| --- | --- | --- |
| `mode: "qr"` | – | open the QR page instead of the password page |
| `hideQrEntry` | `false` | hide the "扫码登录" entry on the password page |
| `allowQrFallback` | `true` | let the user go back from the QR page to password sign-in |

Behaviour notes:

- The entry is **JS-managed**: on phone-sized viewports (`max-width: 720px`) the iframe
  removes `#qrEntry` from the DOM at init and never restores it. Tablets/desktops keep it.
- The QR page polls every 2 s; once the phone scans, it overlays a green check
  ("已扫码，请在手机上确认登录").
- The mobile confirm page (`/lib/ay-account/qr.html#t=<ticket>`) bundles this SDK and
  signs the user in through `sdk.login()` when needed — no `redirect` parameter.
- Confirming offers "personal device" (30 days refresh) vs "public device"
  (half that, 15 days).

The integrated toast is available as `account.toast` (`loading / success / error / hide`)
and lives in a shadow root, so it does not add globals.

## Build configuration (`.env`)

The mobile QR confirm page needs its own `X-App-Id`. It is **not** hardcoded in
source or in `webpack.config.cjs`; it is read at build time from `.env`:

```ini
# api-web-sdk/ay-account/.env  (gitignored)
QR_PAGE_APP_ID=<your qr confirm-page app id>
```

- `.env` is gitignored (see the repo root `.gitignore`); create it locally.
- `process.env.QR_PAGE_APP_ID` wins, so CI can do
  `QR_PAGE_APP_ID=... npm run build`.
- Missing value → the build fails with a clear message instead of shipping an
  empty appId.
- The same id must exist in the worker's `ALLOWED_APP_IDS`, otherwise the confirm
  page gets `1019 INVALID_APP_ID`. It is a public identifier, not a secret.

## Build min files

```bash
node build-min.mjs
# or double-click build-min.bat
```

Generates `login.min.js` and `main.min.js` without source maps.

When `PRODUCE = true`, the iframe URL carries `min=1`; `login.html` loads
`login.min.js` first and automatically falls back to `login.js` if the min file
is missing. Host pages can use `main.min.js` directly.

## Notes

- `PRODUCE = true`: API + iframe + Geetest + toast icons all use
  `https://online.undz.cn`.
- `PRODUCE = false`: API endpoints still target `https://online.undz.cn`, while
  static assets (iframe page, Geetest, toast icons) resolve relative to the SDK
  script.
- Inline (`container`) mode delegates sign-in/register API calls to the host SDK,
  so Geetest appears in the host page.
- Opening `login()` / `register()` shows a host loading toast until the iframe
  sends `isReady`. `loadingToast` defaults to `false` in inline mode and `true`
  in fullscreen mode; pass a boolean to override it.
- Registration (SDK >= 3.2.0) calls `register/verification/start`; the backend
  chooses a traditional email-code page or a reverse-email page. The final
  `/register` call uses the returned `verifySessionId`.
- Fullscreen mode runs sign-in/register inside the iframe, so Geetest appears
  inside the iframe.
- `theme: "auto"` follows `prefers-color-scheme`.
- Page transitions: `next` / `back` for login ↔ register, `up` / `down` for
  the third-party panel.
