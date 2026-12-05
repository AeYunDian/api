// qr.js —— 手机扫码确认页（/lib/ay-account/qr.html）。
//
// 这个页面自己装 SDK，自己处理「没登录 → 登录 → 回来确认」，不再用 login.html 的
// redirect 参数（少一个开放重定向面）。
//
// 流程：读 hash 里的 ticket → scan（绑定 scanToken）→ sdk.verify()/sdk.login()
//       → 选私人/公共设备 → confirm → 「已确认，请回到电脑继续」。

import { AyAccount } from "./sdk/ay-account.js";
import { API_BASE, API_QR, QR_PAGE_APP_ID } from "./shared/config/api.js";
import { VERSION } from "./shared/config/version.js";

const DICT = {
    "zh-cn": {
        loading: "正在读取二维码…",
        confirmTitle: "确认登录",
        confirmDesc: "请确认下方信息，登录后这台设备将保持登录状态。",
        site: "{site} 请求登录",
        scopeTitle: "这台设备是？",
        scopeTrusted: "私人设备",
        scopePublic: "公共设备（15 天后需重新验证）",
        confirmBtn: "确认登录",
        cancelBtn: "取消",
        needLogin: "请先登录 AyAccount",
        loginBtn: "登录 AyAccount",
        done: "已确认，请回到电脑继续",
        canceled: "已取消",
        already: "该二维码已被其他设备扫描",
        invalid: "二维码已失效，请在电脑上刷新",
        requestFailed: "请求失败，请稍后重试",
        unknownSite: "未知站点",
    },
    "zh-hk": {
        loading: "正在讀取二維碼…",
        confirmTitle: "確認登錄",
        confirmDesc: "請確認下方信息，登錄後這台設備將保持登錄狀態。",
        site: "{site} 請求登錄",
        scopeTitle: "這台設備是？",
        scopeTrusted: "私人設備",
        scopePublic: "公共設備（15 天後需重新驗證）",
        confirmBtn: "確認登錄",
        cancelBtn: "取消",
        needLogin: "請先登錄 AyAccount，再回來確認。",
        loginBtn: "登錄 AyAccount",
        done: "已確認，請回到電腦繼續",
        canceled: "已取消",
        already: "該二維碼已被其他設備掃描",
        invalid: "二維碼已失效，請在電腦上刷新",
        requestFailed: "請求失敗，請稍後重試",
        unknownSite: "未知站點",
    },
    "en-us": {
        loading: "Reading QR code…",
        confirmTitle: "Confirm sign-in",
        confirmDesc:
            "Confirm the details below. This device will stay signed in.",
        site: "{site} requests sign-in",
        scopeTitle: "What kind of device is this?",
        scopeTrusted: "Personal device",
        scopePublic: "Public device (re-verify after 15 days)",
        confirmBtn: "Confirm",
        cancelBtn: "Cancel",
        needLogin: "Sign in to AyAccount first, then come back.",
        loginBtn: "Sign in to AyAccount",
        done: "Confirmed. Go back to your computer.",
        canceled: "Canceled",
        already: "This QR code was scanned by another device",
        invalid: "This QR code is no longer valid. Refresh it on your computer.",
        requestFailed: "Request failed, please try again",
        unknownSite: "unknown site",
    },
};

function detectLang() {
    const raw = String(navigator.language || "zh-cn").toLowerCase();
    if (raw.startsWith("zh")) {
        return /hant|hk|tw|mo/.test(raw) ? "zh-hk" : "zh-cn";
    }
    return "en-us";
}

const LANG = detectLang();
const TEXT = DICT[LANG] || DICT["zh-cn"];

const els = {
    avatar: document.querySelector("#userAvatar"),
    userName: document.querySelector("#userName"),
    site: document.querySelector("#siteHint"),
    confirmBtn: document.querySelector("#confirmBtn"),
    cancelBtn: document.querySelector("#cancelBtn"),
    loginBtn: document.querySelector("#loginBtn"),
    error: document.querySelector("#confirmError"),
};

const DEFAULT_AVATAR = "https://online.undz.cn/default-avatar.svg";

let ticket = "";
let scanToken = "";
let sdk = null;
let submitting = false;

function t(key) {
    return TEXT[key] || key;
}

function fmt(value, vars) {
    return String(value).replace(/\{(\w+)\}/g, (match, key) =>
        vars && vars[key] !== undefined ? vars[key] : match,
    );
}

function setState(state) {
    document.body.dataset.state = state;
}

function applyText() {
    document.documentElement.lang = LANG;
    document.querySelectorAll("[data-text]").forEach((el) => {
        const key = el.getAttribute("data-text");
        if (key) el.textContent = t(key);
    });
}

function scanStorageKey(value) {
    return `ayqr:${value}`;
}

async function post(path, body) {
    const response = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "X-App-Id": QR_PAGE_APP_ID,
            "X-SDK-VER": VERSION,
            "X-App-Ver": VERSION,
        },
        body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const err = new Error(data.error || t("requestFailed"));
        err.error_code = data.error_code;
        throw err;
    }
    return data;
}

async function readTicketFromUrl() {
    const hash = location.hash.startsWith("#")
        ? location.hash.slice(1)
        : location.hash;
    const fromHash = new URLSearchParams(hash).get("t");
    const fromQuery = new URLSearchParams(location.search).get("t");
    const value = String(fromHash || fromQuery || "").trim();
    // 立刻把票据从地址栏抹掉，避免截图/复制带票 URL
    history.replaceState(null, "", location.pathname);
    return value;
}

function showUser(user) {
    if (!user) return;
    els.userName.textContent = user.username || "";
    els.avatar.src = user.avatar || DEFAULT_AVATAR;
    els.avatar.alt = user.username || "";
}

function stateFromError(code) {
    const value = Number(code);
    if (value === 1075) return "already";
    if (value === 1077) return "canceled";
    return "invalid";
}

async function ensureLogin() {
    try {
        const res = await sdk.verify();
        if (res && res.valid && res.user) return res.user;
    } catch {
        /* 未登录 */
    }
    try {
        const result = await sdk.login();
        if (result && result.user) return result.user;
    } catch {
        /* 用户关闭 / 网络失败 */
    }
    try {
        const res = await sdk.verify();
        if (res && res.valid && res.user) return res.user;
    } catch {
        /* 仍未登录 */
    }
    return null;
}

async function submit(action) {
    if (submitting) return;
    submitting = true;
    els.confirmBtn.disabled = true;
    els.cancelBtn.disabled = true;
    els.error.hidden = true;

    try {
        const payload = { ticket, scanToken, action };
        if (action === "confirm") {
            const checked = document.querySelector(
                'input[name="scope"]:checked',
            );
            payload.scope =
                checked && checked.value === "public" ? "public" : "trusted";
        }
        const res = await post(API_QR.CONFIRM, payload);
        try {
            sessionStorage.removeItem(scanStorageKey(ticket));
        } catch {
            /* 隐私模式下 sessionStorage 可能不可用 */
        }
        if (action === "cancel" || res.status === "canceled") {
            setState("canceled");
        } else {
            setState("done");
        }
    } catch (err) {
        if (action === "cancel") {
            setState("canceled");
            return;
        }
        const code = Number(err && err.error_code);
        if (code === 1075 || code === 1077 || code === 1073 || code === 1074) {
            setState(stateFromError(code));
        } else {
            els.error.hidden = false;
            els.error.textContent = (err && err.message) || t("requestFailed");
        }
    } finally {
        submitting = false;
        els.confirmBtn.disabled = false;
        els.cancelBtn.disabled = false;
    }
}

async function startLoginAgain() {
    if (!sdk) return;
    els.loginBtn.disabled = true;
    try {
        const user = await ensureLogin();
        if (user) {
            showUser(user);
            setState("confirm");
        } else {
            setState("needLogin");
        }
    } finally {
        els.loginBtn.disabled = false;
    }
}

async function main() {
    applyText();

    if (!QR_PAGE_APP_ID) {
        console.error(
            "[AyAccount] QR_PAGE_APP_ID is not configured; set it in api-web-sdk/ay-account/.env and rebuild",
        );
        setState("invalid");
        return;
    }

    ticket = await readTicketFromUrl();
    if (!ticket) {
        setState("invalid");
        return;
    }

    // 1. 扫票：首次会绑定 scanToken（同机重开用 sessionStorage 里的旧 token）
    try {
        scanToken = sessionStorage.getItem(scanStorageKey(ticket)) || "";
    } catch {
        scanToken = "";
    }

    let context;
    try {
        context = await post(
            API_QR.SCAN,
            scanToken ? { ticket, scanToken } : { ticket },
        );
    } catch (err) {
        setState(stateFromError(err && err.error_code));
        return;
    }

    if (context && context.scanToken) {
        scanToken = context.scanToken;
        try {
            sessionStorage.setItem(scanStorageKey(ticket), scanToken);
        } catch {
            /* ignore */
        }
    }

    els.site.textContent = fmt(t("site"), {
        site: (context && context.clientHint) || t("unknownSite"),
    });

    if (context && context.status === "confirmed") {
        setState("done");
        return;
    }

    // 2. 会话：页面自己持有，不再依赖 login.html 的 redirect
    sdk = new AyAccount({ appId: QR_PAGE_APP_ID, theme: "auto", i18n: LANG });
    const user = await ensureLogin();
    if (!user) {
        setState("needLogin");
        return;
    }

    showUser(user);
    setState("confirm");
}

els.confirmBtn.addEventListener("click", () => submit("confirm"));
els.cancelBtn.addEventListener("click", () => submit("cancel"));
els.loginBtn.addEventListener("click", startLoginAgain);

main().catch((err) => {
    console.error("[AyAccount] qr page failed:", err);
    setState("invalid");
});
