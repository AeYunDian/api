/**
 * @file AyAccountSDK — AyAccount login / registration surface
 * @license MIT
 *
 * Public API is compatible with account-sdk.js 2.2.0:
 *   window.AyAccount, window.createAyAccount
 *   new AyAccount({ appId, i18n, theme? })
 *   login(config?), register(config?), logout(), testServer(), verify(),
 *   refresh(), changePassword(old, new), close(), updateI18n(), changeLanguage()
 *
 * Extra optional config (all backwards compatible):
 *   theme: "auto" | "light" | "dark"   (default "auto")
 *   lang: string                        (per-open language override)
 *   autoClose: boolean                  (default true)
 *   zIndex: number                      (fullscreen iframe stack)
 *   height: string                      (inline container height)
 *   mode: "qr"                          (open the QR-code sign-in page, see qrLogin)
 *   hideQrEntry: boolean                (hide the "扫码登录" entry on the login page)
 *   allowQrFallback: boolean            (allow switching from the QR page back to password)
 *
 * QR sign-in (3.3.0):
 *   login({ mode: "qr" }), qrLogin(config), qrStart({ hint }) — independent from OAuth
 *   providers; the QR page and the mobile confirm page live in their own modules.
 *
 * Toast is integrated into this SDK (shadow DOM, no global AyShowResult).
 */

import { AyAccount, createAyAccount } from "./sdk/ay-account.js";

if (typeof window === "undefined") {
    throw new Error("AyAccountSDK requires browser environment");
}

window.AyAccount = AyAccount;
window.createAyAccount = createAyAccount;
