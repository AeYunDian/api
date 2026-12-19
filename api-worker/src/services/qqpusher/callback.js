// src/services/qqpusher/callback.js

import { signCallbackValidation } from './crypto.js';
import { getBinding, deleteBinding } from './kvStore.js';
import {
    createOAuthLoginUrl,
    revokeOAuthRefreshTokenBestEffort,
} from './oauth.js';
import {
    sendQQMessage,
    buildCommandButton,
    buildLinkButton,
    buildKeyboardRow,
} from './qqApi.js';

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

    // op 13 回调地址验证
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

    // op 0 事件分发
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
            console.error(
                `处理事件 ${eventType} 失败:`,
                err?.message || String(err),
                err?.stack || ''
            );
        }
    }

    return new Response('OK', { status: 200 });
}

async function processIncomingMessage(env, kv, ctx) {
    const {
        openid,
        targetType,
        targetId,
        groupOpenid,
        content,
        msgId,
        requestOrigin,
    } = ctx;

    const command = (content || '').trim().toLowerCase();
    const binding = await getBinding(kv, openid);

    // ========== 已绑定 ==========
    if (binding) {
        // 退出登录
        if (command === 'logout') {
            await deleteBinding(kv, openid);
            await revokeOAuthRefreshTokenBestEffort(env, binding.refresh_token);

            const keyboard = buildKeyboardRow([
                buildCommandButton({
                    id: 'btn_login_again',
                    label: '填入 login',
                    data: 'login',
                    style: 1,
                    enter: false,
                }),
            ]);

            await sendQQMessage(env, kv, {
                targetType,
                targetId,
                msgId,
                msgSeq: 1,
                markdown:
                    '**已退出登录**\n\n已解除当前 QQ 与账号的绑定。\n如需重新登录，请发送 `login`。',
                keyboard,
            });
            return;
        }

        // 查看自己的 openid 与推送示例
        if (command === 'myopenid') {
            const baseOrigin =
                requestOrigin && /^https?:\/\//i.test(requestOrigin)
                    ? requestOrigin
                    : 'https://qqpusher.undz.cn';

            const keyPart = env.KEY
                ? `key=${encodeURIComponent(env.KEY)}`
                : 'key=YOUR_KEY';

            const sampleUrl =
                `${baseOrigin}/send?${keyPart}` +
                `&type=${encodeURIComponent(targetType)}` +
                `&openid=${encodeURIComponent(openid)}` +
                `&content=hello`;

            const lines = [
                `你的 OpenID：${openid}`,
            ];

            // 群场景额外展示 group_openid（不影响 c2c 示例）
            if (targetType === 'group' && groupOpenid) {
                lines.push(`当前群 GroupOpenID：${groupOpenid}`);
                lines.push(
                    `群推送示例：${baseOrigin}/send?${keyPart}&type=group&openid=${encodeURIComponent(groupOpenid)}&content=hello`
                );
            }

            lines.push('');
            lines.push('主动推送使用示例（默认发送 hello）：');
            lines.push(sampleUrl);

            await sendQQMessage(env, kv, {
                targetType,
                targetId,
                msgId,
                msgSeq: 1,
                content: lines.join('\n'),
            });
            return;
        }

        // 已绑定且不是 logout / myopenid：忽略
        return;
    }

    // ========== 未绑定 ==========
    if (command === 'login') {
        const loginUrl = await createOAuthLoginUrl(env, kv, {
            openid,
            targetType,
            groupOpenid,
            requestOrigin,
        });

        const keyboard = buildKeyboardRow([
            buildLinkButton({
                id: 'btn_open_login',
                label: '打开登录链接',
                url: loginUrl,
                style: 4,
            }),
        ]);

        await sendQQMessage(env, kv, {
            targetType,
            targetId,
            msgId,
            msgSeq: 1,
            markdown: `**账号登录与绑定**\n\n请打开以下链接完成授权：\n${loginUrl}\n\n也可以直接点击下方按钮打开链接。`,
            keyboard,
        });
        return;
    }

    // 未绑定且非 login：提示完整句子 + 填入 login 按钮
    const keyboard = buildKeyboardRow([
        buildCommandButton({
            id: 'btn_fill_login',
            label: '填入 login',
            data: 'login',
            style: 1,
            enter: false,
        }),
    ]);

    await sendQQMessage(env, kv, {
        targetType,
        targetId,
        msgId,
        msgSeq: 1,
        markdown:
            '**当前尚未绑定账号**\n\n请发送 `login` 获取登录链接，完成账号登录与绑定。',
        keyboard,
    });
}