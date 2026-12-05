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
        loadingTitle: "登录",
        loading: "正在读取二维码…",
        confirmTitle: "确认登录",
        siteBefore: "应用 ",
        siteAfter: " 请求登录，确认后这台设备将保持登录状态。",
        currentAccount: "当前账号",
        scopeTitle: "这台设备是？",
        scopeTrustedTitle: "私人设备",
        scopeTrustedDesc: "保持登录 30 天",
        scopePublicTitle: "公共设备",
        scopePublicDesc: "15 天后需重新验证",
        confirmBtn: "确认登录",
        cancelBtn: "取消",
        needLoginTitle: "请先登录",
        needLogin: "请先登录 AyAccount",
        loginBtn: "登录 AyAccount",
        doneTitle: "已确认",
        done: "请回到电脑继续；可以关闭此页面。",
        canceledTitle: "已取消",
        canceled: "可以关闭此页面，或在电脑上重新扫码。",
        alreadyTitle: "该二维码已被其他设备扫描",
        already: "请在电脑上刷新二维码后重试。",
        invalidTitle: "二维码已失效",
        invalid: "请在电脑上刷新二维码。",
        requestFailed: "请求失败，请稍后重试",
        unknownSite: "未知站点",
    },
    "zh-hk": {
        loadingTitle: "登錄",
        loading: "正在讀取二維碼…",
        confirmTitle: "確認登錄",
        siteBefore: "應用 ",
        siteAfter: " 請求登錄，確認後這台設備將保持登錄狀態。",
        currentAccount: "當前賬號",
        scopeTitle: "這台設備是？",
        scopeTrustedTitle: "私人設備",
        scopeTrustedDesc: "保持登錄 30 天",
        scopePublicTitle: "公共設備",
        scopePublicDesc: "15 天後需重新驗證",
        confirmBtn: "確認登錄",
        cancelBtn: "取消",
        needLoginTitle: "請先登錄",
        needLogin: "請先登錄 AyAccount",
        loginBtn: "登錄 AyAccount",
        doneTitle: "已確認",
        done: "請回到電腦繼續；可以關閉此頁面。",
        canceledTitle: "已取消",
        canceled: "可以關閉此頁面，或在電腦上重新掃碼。",
        alreadyTitle: "該二維碼已被其他設備掃描",
        already: "請在電腦上刷新二維碼後重試。",
        invalidTitle: "二維碼已失效",
        invalid: "請在電腦上刷新二維碼。",
        requestFailed: "請求失敗，請稍後重試",
        unknownSite: "未知站點",
    },
    "en-us": {
        loadingTitle: "Sign in",
        loading: "Reading QR code…",
        confirmTitle: "Confirm sign-in",
        siteBefore: "The app ",
        siteAfter:
            " is requesting sign-in. This device will stay signed in after you confirm.",
        currentAccount: "Current account",
        scopeTitle: "What kind of device is this?",
        scopeTrustedTitle: "Personal device",
        scopeTrustedDesc: "Stay signed in for 30 days",
        scopePublicTitle: "Public device",
        scopePublicDesc: "Re-verify after 15 days",
        confirmBtn: "Confirm",
        cancelBtn: "Cancel",
        needLoginTitle: "Sign in first",
        needLogin: "Sign in to AyAccount",
        loginBtn: "Sign in to AyAccount",
        doneTitle: "Confirmed",
        done: "Go back to your computer. You can close this page.",
        canceledTitle: "Canceled",
        canceled: "You can close this page, or scan again on your computer.",
        alreadyTitle: "Scanned by another device",
        already: "Refresh the QR code on your computer and try again.",
        invalidTitle: "QR code is no longer valid",
        invalid: "Refresh the QR code on your computer.",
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
    progress: document.querySelector(".progress"),
};

const DEFAULT_AVATAR = "https://online.undz.cn/default-avatar.svg";

let ticket = "";
let scanToken = "";
let sdk = null;
let submitting = false;

function t(key) {
    return TEXT[key] || key;
}

const STEP_CLASS = {
    loading: "step-loading",
    confirm: "step-confirm",
    needLogin: "step-needLogin",
    done: "step-done",
    canceled: "step-canceled",
    already: "step-already",
    invalid: "step-invalid",
};

let currentStep = null;

/**
 * 与 consent.html 相同的翻页方式：
 * 先隐藏所有页并清掉动画类，再让目标页 display:block、强制重绘、加上方向类。
 * direction: "back" 从左侧滑入（首次进入加载页用），"next" 从右侧滑入。
 */
function changePage(target, direction = "next") {
    const cls = STEP_CLASS[target];
    if (!cls || target === currentStep) return;

    document.querySelectorAll(".pagination-view > div").forEach((el) => {
        el.style.display = "none";
        el.classList.remove("slide-in-next", "slide-in-back");
    });

    const active = document.querySelector(`.${cls}`);
    if (!active) return;

    active.style.display = "block";
    void active.offsetWidth; // 触发重绘，保证动画每次都会重播
    active.classList.add(
        direction === "back" ? "slide-in-back" : "slide-in-next",
    );

    // 进度点只在加载页显示（等同 consent 的 applyMode）
    if (els.progress) {
        els.progress.style.display = target === "loading" ? "block" : "none";
    }

    document.body.dataset.state = target;
    currentStep = target;
    window.scrollTo(0, 0);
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

        // 只认服务端明确的终态：canceled / confirmed。
        // 其它情况（例如历史上的 kind 映射错误导致 status=canceled）一律按失败处理，
        // 不再“非 canceled 即成功”，避免把没成功的操作显示成已确认。
        const canceled = action === "cancel" || res?.status === "canceled";
        const confirmed = res?.ok === true && res.status === "confirmed";
        if (!canceled && !confirmed) {
            throw new Error(t("requestFailed"));
        }

        try {
            sessionStorage.removeItem(scanStorageKey(ticket));
        } catch {
            /* 隐私模式下 sessionStorage 可能不可用 */
        }
        changePage(canceled ? "canceled" : "done");
    } catch (err) {
        if (action === "cancel") {
            changePage("canceled");
            return;
        }
        const code = Number(err && err.error_code);
        if (code === 1075 || code === 1077 || code === 1073 || code === 1074) {
            changePage(stateFromError(code));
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
            changePage("confirm");
        } else {
            changePage("needLogin");
        }
    } finally {
        els.loginBtn.disabled = false;
    }
}

async function main() {
    applyText();
    // 首屏：从左侧滑入（等同 consent 的 changePage("s1", "back")）
    changePage("loading", "back");

    if (!QR_PAGE_APP_ID) {
        console.error(
            "[AyAccount] QR_PAGE_APP_ID is not configured; set it in api-web-sdk/ay-account/.env and rebuild",
        );
        changePage("invalid");
        return;
    }

    ticket = await readTicketFromUrl();
    if (!ticket) {
        changePage("invalid");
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
        changePage(stateFromError(err && err.error_code));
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

    els.site.textContent = (context && context.clientHint) || t("unknownSite");

    if (context && context.status === "confirmed") {
        changePage("done");
        return;
    }

    // 2. 会话：页面自己持有，不再依赖 login.html 的 redirect
    sdk = new AyAccount({ appId: QR_PAGE_APP_ID, theme: "auto", i18n: LANG });
    const user = await ensureLogin();
    if (!user) {
        changePage("needLogin");
        return;
    }

    showUser(user);
    changePage("confirm");
}

els.confirmBtn.addEventListener("click", () => submit("confirm"));
els.cancelBtn.addEventListener("click", () => submit("cancel"));
els.loginBtn.addEventListener("click", startLoginAgain);

main().catch((err) => {
    console.error("[AyAccount] qr page failed:", err);
    changePage("invalid");
});
