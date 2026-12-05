import { state } from "./state.js";
import { dom, pages } from "./dom.js";
import { translatePage } from "./i18n.js";
import {
    updateChrome,
    scheduleHeight,
    setPageImmediate,
} from "./navigation.js";
import { applyMode, applyTheme, applyFill } from "./theme.js";
import { syncFieldLabels, stopEmailCountdown } from "./busy.js";
import { bindEvents, installRipple } from "./events.js";
import { onMessage, reveal } from "./messages.js";
import {
    applyProviderVisibility,
    postToParent,
    stopReverseCountdown,
    stopReversePolling,
} from "./auth.js";
import { isPhoneUi } from "./utils.js";
import { startQr, closeQr } from "./qr.js";

export function readQuery() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const theme = params.get("theme");
    const lang = params.get("lang");
    const tab = params.get("tab");
    const only = params.get("only");
    const fill = params.get("fill");
    const enter = params.get("enter");
    if (lang) state.config.lang = lang;
    applyMode(mode === "inline");
    applyTheme(theme || "auto");
    applyFill(fill === null ? mode === "inline" : fill === "1");
    if (enter) state.config.enterAnimation = enter;

    if (only === "qr") {
        // 纯扫码弹窗：锁死页面。手机上扫码没有意义，直接降级到密码登录。
        if (state.qrEnabled) {
            state.openedMode = "qr";
            state.lockedPage = "qr";
            dom.card.setAttribute("data-only", "qr");
            dom.tabs.hidden = true;
            dom.tabs.style.display = "none";
            if (dom.toLogin) {
                dom.toLogin.hidden = true;
                dom.toLogin.style.display = "none";
            }
            setPageImmediate("qr");
        } else {
            state.openedMode = "login";
            setPageImmediate("login");
        }
    } else if (only === "login" || only === "register") {
        state.openedMode = only;
        state.lockedPage = only;
        dom.card.setAttribute("data-only", only);
        dom.tabs.hidden = true;
        dom.tabs.style.display = "none";
        if (dom.toLogin) dom.toLogin.style.display = "none";
        setPageImmediate(only);
    } else if (tab === "qr") {
        if (state.qrEnabled) {
            state.openedMode = "qr";
            setPageImmediate("qr");
        } else {
            state.openedMode = "login";
            updateChrome("login");
        }
    } else if (tab === "register") {
        state.openedMode = "register";
        pages.login.classList.remove("is-active");
        pages.register.classList.add("is-active");
        state.page = "register";
        updateChrome("register");
    } else {
        state.openedMode = "login";
        updateChrome("login");
    }
}

export function init() {
    // 1. 扫码能力只在初始化时判断一次：手机 UI 关掉入口，之后不做任何恢复。
    state.qrEnabled = !isPhoneUi();

    readQuery();
    bindEvents();
    installRipple();
    window.addEventListener("message", onMessage);
    translatePage();
    updateChrome(state.page);
    applyProviderVisibility();
    syncFieldLabels();
    postToParent({ action: "isReady" });

    // 2. 手机：直接把入口从 DOM 里摘掉（不是 display:none），窗口放大也不会回来。
    if (!state.qrEnabled && dom.qrEntry) {
        dom.qrEntry.remove();
        dom.qrEntry = null;
    }

    // 3. 直接打开（没有宿主 configWindow）时也能启动扫码；有 config 时由 messages.js 提前启动。
    setTimeout(() => {
        if (state.page === "qr" && !state.qrBooted) startQr();
    }, 700);

    scheduleHeight();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(scheduleHeight).catch(() => {});
    }
    if (window.ResizeObserver) {
        const observer = new ResizeObserver(scheduleHeight);
        Object.keys(pages).forEach((key) => observer.observe(pages[key]));
    }
    window.addEventListener("resize", scheduleHeight);
    window.addEventListener("pagehide", () => {
        stopEmailCountdown();
        stopReversePolling();
        stopReverseCountdown();
        closeQr();
    });
    window.addEventListener("load", syncFieldLabels);
    setTimeout(syncFieldLabels, 400);
    setTimeout(syncFieldLabels, 1200);
    // If we are opened directly (not inside the SDK), still show the UI.
    setTimeout(() => {
        if (!state.configReady) reveal();
    }, 600);
}
