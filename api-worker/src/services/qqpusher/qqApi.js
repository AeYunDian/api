// src/services/qqpusher/qqApi.js

import { QQ_CONFIG, KV_KEYS, TTL } from './config.js';
import { getJson, putJson } from './kvStore.js';

/**
 * 获取 QQ Bot AccessToken（带 KV 缓存）
 */
export async function getBotAccessToken(env, kv, forceRefresh = false) {
    const now = Date.now();

    if (!forceRefresh) {
        const cached = await getJson(kv, KV_KEYS.BOT_TOKEN);
        if (
            cached?.token &&
            now < cached.expiresAt - TTL.BOT_TOKEN_SAFE_MARGIN * 1000
        ) {
            return cached.token;
        }
    }

    const res = await fetch(QQ_CONFIG.TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            appId: env.QQ_BOT_APPID,
            clientSecret: env.QQ_BOT_SECRET,
        }),
    });

    const text = await res.text();
    let data = {};
    try {
        data = JSON.parse(text);
    } catch { }

    if (!res.ok || !data.access_token) {
        const msg = `获取 QQ Bot access_token 失败 [${res.status}]: ${text}`;
        console.error(msg);
        throw new Error(msg);
    }

    const expiresIn = Number(data.expires_in) || 7200;
    const expiresAt = now + expiresIn * 1000;

    await putJson(
        kv,
        KV_KEYS.BOT_TOKEN,
        { token: data.access_token, expiresAt },
        Math.max(60, expiresIn - TTL.BOT_TOKEN_SAFE_MARGIN)
    );

    return data.access_token;
}

/**
 * 去掉 URL 协议头，降低被 QQ 未报备 URL 规则拦截的概率
 */
export function sanitizeUrlForQQ(content) {
    return String(content).replace(/https?:\/\//gi, '');
}

// ================= 键盘 / 按钮构建工具 =================

/**
 * 指令按钮：点击后在输入框插入 data（不自动发送）
 * action.type = 2
 */
export function buildCommandButton({
    id,
    label,
    data,
    style = 1,
    enter = false,
    reply = false,
    unsupportTips = '请升级QQ版本',
}) {
    return {
        id,
        render_data: {
            label: String(label).slice(0, 10),
            visited_label: String(label).slice(0, 10),
            style,
        },
        action: {
            type: 2,
            permission: { type: 2 }, // 所有人可用
            data,
            enter,
            reply,
            unsupport_tips: unsupportTips,
        },
    };
}

/**
 * 链接跳转按钮：点击直接打开 URL
 * action.type = 0
 */
export function buildLinkButton({
    id,
    label,
    url,
    style = 4,
    unsupportTips = '请升级QQ版本',
}) {
    return {
        id,
        render_data: {
            label: String(label).slice(0, 10),
            visited_label: '已打开',
            style,
        },
        action: {
            type: 0,
            permission: { type: 2 },
            data: url,
            unsupport_tips: unsupportTips,
        },
    };
}

/**
 * 用按钮数组构建单行键盘
 */
export function buildKeyboardRow(buttons) {
    return {
        content: {
            rows: [
                {
                    buttons,
                },
            ],
        },
    };
}

/**
 * 构建纯文本负载（msg_type = 0）
 */
export function buildTextPayload({ content, keyboard, suggestPrompt }) {
    const payload = {
        msg_type: 0,
        content: content || '',
    };
    if (keyboard) payload.keyboard = keyboard;
    if (suggestPrompt) payload.suggest_prompt = suggestPrompt;
    return payload;
}

/**
 * 构建 Markdown 负载（msg_type = 2）
 */
export function buildMarkdownPayload({ content, keyboard, suggestPrompt }) {
    const payload = {
        msg_type: 2,
        markdown: {
            content: content || '',
        },
    };
    if (keyboard) payload.keyboard = keyboard;
    if (suggestPrompt) payload.suggest_prompt = suggestPrompt;
    return payload;
}

/**
 * 构建图文卡片负载（msg_type = 8）
 * card.type = "tuwen"
 */
export function buildCardPayload({
    title,
    description,
    url,
    picUrl,
    keyboard,
    suggestPrompt,
}) {
    const payload = {
        msg_type: 8,
        card: {
            type: 'tuwen',
            content: {
                title: String(title).slice(0, 50),
                description: String(description).slice(0, 200),
                url,
                pic_url: picUrl,
            },
        },
    };
    if (keyboard) payload.keyboard = keyboard;
    if (suggestPrompt) payload.suggest_prompt = suggestPrompt;
    return payload;
}

// ================= 底层发送 =================

async function doSend(env, kv, body, { targetType, targetId }, forceRefresh) {
    const token = await getBotAccessToken(env, kv, forceRefresh);

    const path =
        targetType === 'group'
            ? `/v2/groups/${targetId}/messages`
            : `/v2/users/${targetId}/messages`;

    const url = `${QQ_CONFIG.API_BASE}${path}`;

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            Authorization: `QQBot ${token}`,
            'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(body),
    });

    const text = await res.text();
    let json = null;
    try {
        json = JSON.parse(text);
    } catch { }

    return { res, text, json, url, body };
}

function isUrlBlockedError(json) {
    const code = json?.err_code;
    return (
        code === 40034028 ||
        code === 40034103 ||
        code === 40054010 ||
        code === 304003
    );
}

function isMarkdownUnsupportedError(json) {
    const code = json?.err_code;
    return (
        code === 40034011 ||
        code === 40034012 ||
        code === 40034124 ||
        code === 40034127
    );
}

function isCardUnsupportedError(json) {
    const code = json?.err_code;
    return (
        code === 22006 ||
        code === 304061 ||
        code === 304004 ||
        code === 40034031
    );
}

function isKeyboardError(json) {
    const code = json?.err_code;
    return (
        code === 40034029 ||
        code === 40034106 ||
        code === 40034108 ||
        code === 40034109
    );
}

function attachPassiveFields(body, msgId, msgSeq) {
    if (msgId) {
        body.msg_id = msgId;
        body.msg_seq = msgSeq || 1;
    }
    return body;
}

/**
 * 统一发送入口
 *
 * 支持：
 * - sendQQMessage(env, kv, { targetType, targetId, content, msgId, msgSeq, keyboard })
 * - sendQQMessage(env, kv, { targetType, targetId, markdown: "## xxx", msgId, msgSeq, keyboard })
 * - sendQQMessage(env, kv, { targetType, targetId, card: { title, description, url, picUrl }, msgId, msgSeq, keyboard })
 */
export async function sendQQMessage(env, kv, opts) {
    const {
        targetType,
        targetId,
        msgId,
        msgSeq = 1,
        keyboard,
        suggestPrompt,
    } = opts;

    const target = { targetType, targetId };

    // 判断消息类型
    let mode = 'text';
    if (opts.card) mode = 'card';
    else if (opts.markdown !== undefined) mode = 'markdown';
    else if (opts.msgType === 8) mode = 'card';
    else if (opts.msgType === 2) mode = 'markdown';

    let body;

    if (mode === 'card' && opts.card) {
        body = buildCardPayload({
            title: opts.card.title || '通知',
            description: opts.card.description || '',
            url: opts.card.url || '',
            picUrl:
                opts.card.picUrl ||
                opts.card.pic_url ||
                'https://online.undz.cn/default-avatar.svg',
            keyboard,
            suggestPrompt,
        });
    } else if (mode === 'markdown') {
        const mdContent =
            typeof opts.markdown === 'string'
                ? opts.markdown
                : opts.markdown?.content || opts.content || '';

        body = buildMarkdownPayload({
            content: mdContent,
            keyboard,
            suggestPrompt,
        });
    } else {
        body = buildTextPayload({
            content: opts.content || '',
            keyboard,
            suggestPrompt,
        });
    }

    attachPassiveFields(body, msgId, msgSeq);

    let out = await doSend(env, kv, body, target, false);

    // 1. Token 失效：清缓存重试一次
    if (out.json?.err_code === 40011027 || out.res.status === 401) {
        await kv.delete(KV_KEYS.BOT_TOKEN);
        out = await doSend(env, kv, body, target, true);
    }

    // 2. Markdown 不可用：降级为纯文本 + 原 keyboard
    if (mode === 'markdown' && isMarkdownUnsupportedError(out.json)) {
        const fallbackBody = buildTextPayload({
            content:
                typeof opts.markdown === 'string'
                    ? opts.markdown
                    : opts.markdown?.content || opts.content || '',
            keyboard,
            suggestPrompt,
        });
        attachPassiveFields(fallbackBody, msgId, msgSeq);
        out = await doSend(env, kv, fallbackBody, target, false);
    }

    // 3. 图文卡片不可用：降级为纯文本 + 原 keyboard
    if (mode === 'card' && isCardUnsupportedError(out.json)) {
        const c = opts.card || {};
        const fallbackBody = buildTextPayload({
            content: `${c.title || ''}\n${c.description || ''}\n${c.url || ''}`.trim(),
            keyboard,
            suggestPrompt,
        });
        attachPassiveFields(fallbackBody, msgId, msgSeq);
        out = await doSend(env, kv, fallbackBody, target, false);
    }

    // 4. 键盘报错：去掉 keyboard 重试
    if (body.keyboard && isKeyboardError(out.json)) {
        const noKeyboardBody = { ...body };
        delete noKeyboardBody.keyboard;
        out = await doSend(env, kv, noKeyboardBody, target, false);
    }

    // 5. URL 被拦截：去掉文本中的协议头重试
    if (isUrlBlockedError(out.json)) {
        const fallbackBody = { ...body };

        if (fallbackBody.content) {
            fallbackBody.content = sanitizeUrlForQQ(fallbackBody.content);
        }
        if (fallbackBody.markdown?.content) {
            fallbackBody.markdown = {
                ...fallbackBody.markdown,
                content: sanitizeUrlForQQ(fallbackBody.markdown.content),
            };
        }
        if (fallbackBody.card?.content) {
            const url = fallbackBody.card.content.url || '';
            fallbackBody.card = {
                ...fallbackBody.card,
                content: {
                    ...fallbackBody.card.content,
                    url: sanitizeUrlForQQ(url),
                },
            };
        }

        out = await doSend(env, kv, fallbackBody, target, false);

        // 若去掉协议头仍被拦，则彻底移除链接按钮再降级一次
        if (isUrlBlockedError(out.json)) {
            const stripped = { ...fallbackBody };
            delete stripped.keyboard;
            out = await doSend(env, kv, stripped, target, false);
        }
    }

    const errCode = out.json?.err_code;
    if (!out.res.ok || (errCode && errCode !== 0)) {
        const msg =
            `QQ 发送消息失败 [HTTP ${out.res.status}] ` +
            `err_code=${errCode ?? 'unknown'} message=${out.json?.message ?? ''} ` +
            `trace_id=${out.json?.trace_id ?? out.res.headers.get('x-tps-trace-id') ?? ''} ` +
            `url=${out.url} body=${JSON.stringify(out.body)} resp=${out.text}`;
        console.error(msg);
        throw new Error(msg);
    }

    return out.json || out.text;
}