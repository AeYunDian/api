// src/services/qqpusher/qqApi.js

import { QQ_CONFIG, KV_KEYS, TTL } from './config.js';
import { getJson, putJson } from './kvStore.js';

/**
 * 获取 QQ Bot AccessToken（带 KV 缓存）
 */
export async function getBotAccessToken(env, kv) {
    const cached = await getJson(kv, KV_KEYS.BOT_TOKEN);
    const now = Date.now();
    if (cached?.token && now < cached.expiresAt - TTL.BOT_TOKEN_SAFE_MARGIN * 1000) {
        return cached.token;
    }

    const res = await fetch(QQ_CONFIG.TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            appId: env.QQ_BOT_APPID,
            clientSecret: env.QQ_BOT_SECRET,
        }),
    });

    const data = await res.json();
    if (!data.access_token) {
        throw new Error(`获取 QQ Bot access_token 失败: ${JSON.stringify(data)}`);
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
 * 发送文本消息
 * @param {object} opts
 * @param {'c2c'|'group'} opts.targetType
 * @param {string} opts.targetId - 单聊为 user_openid，群聊为 group_openid
 * @param {string} opts.content
 * @param {string} [opts.msgId] - 被动回复时传事件 id
 */
export async function sendQQMessage(env, kv, { targetType, targetId, content, msgId }) {
    const token = await getBotAccessToken(env, kv);
    const path =
        targetType === 'group'
            ? `/v2/groups/${targetId}/messages`
            : `/v2/users/${targetId}/messages`;

    const body = {
        content,
        msg_type: 0,
    };

    if (msgId) {
        body.msg_id = msgId;
        body.msg_seq = 1;
    }

    const res = await fetch(`${QQ_CONFIG.API_BASE}${path}`, {
        method: 'POST',
        headers: {
            Authorization: `QQBot ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const text = await res.text();
    if (!res.ok) {
        throw new Error(`QQ 发送消息失败 [${res.status}]: ${text}`);
    }
    return text;
}