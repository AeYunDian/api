export const $ = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) =>
    Array.from(ctx.querySelectorAll(sel));

/**
 * 是否手机 UI。
 * 与 sdk/modal.js 判断「移动端 sheet」用同一个断点，保证扫码入口的可见性与弹窗形态一致：
 * 手机（<= 720px）不显示扫码登录，平板 / 桌面显示。
 * 只在 iframe 初始化时调用一次，调用方不得在 resize 后重新判断。
 */
export function isPhoneUi() {
    if (!window.matchMedia) return false;
    return window.matchMedia("(max-width: 720px)").matches;
}
