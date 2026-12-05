// iframe/qr.js —— 扫码登录页的全部逻辑。
//
// 与第三方登录（page-oauth / oauth_login）完全独立：
//   - 独立页面（#page-qr）、独立模块、独立 i18n 命名空间（qr.*）；
//   - 只复用「登录成功之后」的 handleAuthSuccess，不复用 startOauth。
//
// 流程：create → 展示二维码 → 2 秒轮询 → scanned（盖绿勾）→ confirmed（关窗）。

import { state } from "./state.js";
import { dom } from "./dom.js";
import { t } from "./i18n.js";
import { API } from "./constants.js";
import { apiRequest } from "./api.js";
import { parentRequest, handleAuthSuccess } from "./auth.js";
import { navigate } from "./navigation.js";

const POLL_INTERVAL = 2000;
const STATUS_KEY = {
    loading: "loading",
    waiting: "qr.waiting",
    scanned: "qr.scanned",
    expired: "qr.expired",
    canceled: "qr.canceled",
    error: "common.unknown_error",
};

export function setQrStatus(kind, message) {
    state.qrStatus = kind;
    state.qrMessage = message || "";
    if (dom.qrStatus) {
        dom.qrStatus.dataset.state = kind;
        dom.qrStatus.textContent =
            message || t(STATUS_KEY[kind] || "qr.waiting");
    }

    // 二维码遮罩：已扫码（绿勾 + 文案）/ 已过期（红字、无图标）
    if (dom.qrMask) {
        const showMask = kind === "scanned" || kind === "expired";
        dom.qrMask.hidden = !showMask;
        if (showMask) {
            dom.qrMask.dataset.kind = kind;
            if (dom.qrMaskText) {
                dom.qrMaskText.textContent = t(
                    kind === "expired" ? "qr.expired" : "qr.scanned",
                );
            }
        }
    }

    // 倒计时文案：过期后固定「已失效」；其余非等待态清空（颜色不动）
    if (dom.qrCountdown) {
        if (kind === "expired") {
            stopCountdown();
            dom.qrCountdown.textContent = t("qr.expiredShort");
        } else if (kind !== "waiting" && kind !== "scanned") {
            dom.qrCountdown.textContent = "";
        }
    }
}

function stopPolling() {
    if (state.qrTimer) {
        clearTimeout(state.qrTimer);
        state.qrTimer = null;
    }
}

function stopCountdown() {
    if (state.qrCountdownTimer) {
        clearInterval(state.qrCountdownTimer);
        state.qrCountdownTimer = null;
    }
}

/** 只停本地定时器，不动票据 */
export function stopQr() {
    stopPolling();
    stopCountdown();
}

function resetQr() {
    state.qrTicket = "";
    state.qrPollToken = "";
    state.qrExpiresAt = 0;
}

function startCountdown(expiresAt) {
    stopCountdown();
    let dead = false;
    const tick = () => {
        const left = Math.max(0, Math.ceil(expiresAt - Date.now() / 1000));
        if (!left) {
            dead = true;
            stopQr();
            setQrStatus("expired");
            return;
        }
        if (dom.qrCountdown) {
            dom.qrCountdown.textContent = t("qr.countdown").replace(
                "{n}",
                String(left),
            );
        }
    };
    tick();
    if (dead) return; // 首次 tick 就已过期：别再挂 interval
    state.qrCountdownTimer = setInterval(tick, 1000);
}

function schedulePoll(interval = POLL_INTERVAL) {
    stopPolling();
    state.qrTimer = setTimeout(pollQrOnce, interval);
}

async function requestCreate() {
    const body = { hint: location.host };
    return state.config.inline
        ? await parentRequest("qrCreate", body, 20000)
        : await apiRequest(API.QR.CREATE, { method: "POST", body });
}

async function requestPoll() {
    const body = {
        ticket: state.qrTicket,
        pollToken: state.qrPollToken,
    };
    return state.config.inline
        ? await parentRequest("qrPoll", body, 20000)
        : await apiRequest(API.QR.POLL, { method: "POST", body });
}

async function requestCancel(ticket, pollToken) {
    const body = { ticket, pollToken };
    try {
        if (state.config.inline) {
            await parentRequest("qrCancel", body, 10000);
        } else {
            await apiRequest(API.QR.CANCEL, { method: "POST", body });
        }
    } catch {
        /* 取消失败不影响关窗 */
    }
}

/** 打开扫码页时调用：重置状态并申请新票 */
export async function startQr() {
    if (!state.qrEnabled) {
        navigate("login", "back");
        return;
    }
    stopQr();
    resetQr();
    state.qrBooted = true;
    setQrStatus("loading");
    if (dom.qrImage) dom.qrImage.removeAttribute("src");
    if (dom.qrCountdown) dom.qrCountdown.textContent = "";

    try {
        const data = await requestCreate();
        if (!data || !data.ticket) throw new Error(t("common.unknown_error"));
        state.qrTicket = data.ticket;
        state.qrPollToken = data.pollToken;
        state.qrExpiresAt = data.expiresAt;
        if (dom.qrImage) dom.qrImage.src = data.qrImage;
        setQrStatus("waiting");
        startCountdown(data.expiresAt);
        schedulePoll(data.pollInterval || POLL_INTERVAL);
    } catch (err) {
        setQrStatus("error", (err && err.message) || t("common.unknown_error"));
    }
}

export async function pollQrOnce() {
    if (!state.qrTicket || !state.qrEnabled) return;
    let data;
    try {
        data = await requestPoll();
    } catch (err) {
        stopQr();
        const code = Number(err && err.error_code);
        if (code === 1077) setQrStatus("canceled");
        else if (code === 1074 || code === 1073) setQrStatus("expired");
        else setQrStatus("error", err.message);
        return;
    }

    if (data && data.status === "scanned") {
        setQrStatus("scanned");
    } else if (data && data.status === "confirmed" && data.user) {
        stopQr();
        resetQr();
        handleAuthSuccess("login", data);
        return;
    }
    schedulePoll(POLL_INTERVAL);
}

/** 离开扫码页 / 关闭弹窗：停轮询并让服务端作废票据 */
export function closeQr() {
    const ticket = state.qrTicket;
    const pollToken = state.qrPollToken;
    stopQr();
    resetQr();
    if (ticket && pollToken) {
        void requestCancel(ticket, pollToken);
    }
}

export function refreshQr() {
    closeQr();
    void startQr();
}

export function enterQr() {
    if (!state.qrEnabled) return;
    navigate("qr", "up");
    void startQr();
}

export function leaveQr() {
    closeQr();
    const target =
        state.lockedPage && state.lockedPage !== "qr"
            ? state.lockedPage
            : "login";
    navigate(target, "down");
}

/** 宿主的两个扫码配置：入口是否显示、是否允许回到密码登录 */
export function applyQrConfig(config) {
    if (!config || typeof config !== "object") return;
    if (config.hideQrEntry && dom.qrEntry) {
        dom.qrEntry.remove();
        dom.qrEntry = null;
    }
    if (typeof config.allowQrFallback === "boolean") {
        state.qrAllowFallback = config.allowQrFallback;
        if (dom.qrBack) dom.qrBack.hidden = !config.allowQrFallback;
        if (!config.allowQrFallback && !config.only) {
            state.lockedPage = "qr";
        }
    }
    // 语言变化后重刷状态文案（#qrStatus 不带 data-i18n，由 state.qrStatus 驱动）
    if (state.qrStatus && state.qrStatus !== "idle") {
        setQrStatus(state.qrStatus, state.qrMessage);
    }
}
