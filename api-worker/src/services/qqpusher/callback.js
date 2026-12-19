// src/services/qqpusher/callback.js

import { signCallbackValidation } from './crypto.js';
import { getBinding } from './kvStore.js';
import { createOAuthLoginUrl } from './oauth.js';
import { sendQQMessage } from './qqApi.js';

/**
 * QQ Webhook 入口：处理 op13 验证 与 op0 事件分发
 */
export async function handleQQWebhook(request, env, kv) {
    if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    let payload;
    try {
        payload = await request.json();
    } catch {
        return new Response('Invalid JSON', { status: 400 });
    }

    // 1. 回调地址验证 op=13
    if (payload.op === 13) {
        const { plain_token, event_ts } = payload.d || {};
        const signature = await signCallbackValidation(
            event_ts,
            plain_token,
            env.QQ_BOT_SECRET
        );

        return new Response(
            JSON.stringify({ plain_token, signature }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
    }

    // 2. 事件分发 op=0
    if (payload.op === 0) {
        const eventType = payload.t;
        const d = payload.d || {};

        try {
            if (eventType === 'C2C_MESSAGE_CREATE') {
                const openid = d.author?.user_openid || d.author?.id;
                if (openid) {
                    await processIncomingMessage(env, kv, {
                        openid,
                        targetType: 'c2c',
                        targetId: openid,
                        groupOpenid: '',
                        content: (d.content || '').trim(),
                        msgId: d.id,
                        requestOrigin: new URL(request.url).origin,
                    });
                }
            } else if (eventType === 'GROUP_AT_MESSAGE_CREATE') {
                const openid = d.author?.member_openid || d.author?.id;
                const groupOpenid = d.group_openid;
                if (openid && groupOpenid) {
                    await processIncomingMessage(env, kv, {
                        openid,
                        targetType: 'group',
                        targetId: groupOpenid,
                        groupOpenid,
                        content: (d.content || '').trim(),
                        msgId: d.id,
                        requestOrigin: new URL(request.url).origin,
                    });
                }
            }
        } catch (err) {
            console.error(`处理事件 ${eventType} 失败:`, err);
        }
    }

    return new Response('OK', { status: 200 });
}

async function processIncomingMessage(env, kv, ctx) {
    const { openid, targetType, targetId, groupOpenid, content, msgId, requestOrigin } = ctx;

    // 已绑定：不再管用户发啥
    const binding = await getBinding(kv, openid);
    if (binding) {
        return;
    }

    // 未绑定逻辑
    if (content.toLowerCase() === 'login') {
        const loginUrl = await createOAuthLoginUrl(env, kv, {
            openid,
            targetType,
            groupOpenid,
            requestOrigin,
        });
        await sendQQMessage(env, kv, {
            targetType,
            targetId,
            msgId,
            content: loginUrl,
        });
    } else {
        await sendQQMessage(env, kv, {
            targetType,
            targetId,
            msgId,
            content: 'login',
        });
    }
}