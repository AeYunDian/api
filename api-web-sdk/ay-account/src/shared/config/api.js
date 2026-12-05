export const ONLINE_BASE = "https://online.undz.cn";
export const API_BASE = ONLINE_BASE;
export const API_ORIGIN = new URL(API_BASE).origin;

/**
 * 扫码登录接口路径：唯一来源。
 * host（sdk/urls.js）、iframe（iframe/constants.js）与手机确认页（qr.js）都从这里取，
 * 不要在别处重复写字面量。
 */
export const API_QR = {
    CREATE: "/api/ayonline/qr/create",
    SCAN: "/api/ayonline/qr/scan",
    POLL: "/api/ayonline/qr/poll",
    CONFIRM: "/api/ayonline/qr/confirm",
    CANCEL: "/api/ayonline/qr/cancel",
};

/**
 * 手机确认页自己的 appId：构建期由 webpack 的 DefinePlugin 注入 `__AY_QR_APP_ID__`，
 * 值来自 `api-web-sdk/ay-account/.env` 的 `QR_PAGE_APP_ID`（`.env` 不入库）。
 * 不在源码里写死；未注入时返回空串，确认页会直接报错而不是静默用错 id。
 * 该 appId 必须同时存在于服务端 ALLOWED_APP_IDS。
 */
export const QR_PAGE_APP_ID =
    typeof __AY_QR_APP_ID__ !== "undefined" ? __AY_QR_APP_ID__ : "";
