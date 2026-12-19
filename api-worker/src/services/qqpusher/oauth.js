// src/services/qqpusher/oauth.js

import { QQ_CONFIG, getOAuthClientConfig } from './config.js';
import {
    saveOAuthState,
    consumeOAuthState,
    saveBinding,
    saveGroupBinding,
} from './kvStore.js';
import { generateStateToken } from './crypto.js';
import { sendQQMessage } from './qqApi.js';

export async function createOAuthLoginUrl(env, kv, {
    openid,
    targetType,
    groupOpenid,
    requestOrigin,
}) {
    const { clientId, redirectUri, scope } = getOAuthClientConfig(env, requestOrigin);
    const state = generateStateToken();

    await saveOAuthState(kv, state, {
        openid,
        targetType,
        groupOpenid: groupOpenid || '',
        redirectUri,
        createdAt: Date.now(),
    });

    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope,
        state,
    });

    return `${QQ_CONFIG.OAUTH_BASE}${QQ_CONFIG.OAUTH_AUTHORIZE_PATH}?${params.toString()}`;
}

export async function revokeOAuthRefreshTokenBestEffort(env, refreshToken) {
    if (!refreshToken) return;

    try {
        const { clientId, clientSecret } = getOAuthClientConfig(env, '');
        const res = await fetch(`${QQ_CONFIG.OAUTH_BASE}/api/oauth/revoke`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token: refreshToken,
                token_type_hint: 'refresh_token',
                client_id: clientId,
                client_secret: clientSecret,
            }),
        });

        if (!res.ok) {
            console.warn(
                `撤销 OAuth refresh_token 失败 [${res.status}]: ${await res.text()}`
            );
        }
    } catch (err) {
        console.warn('撤销 OAuth refresh_token 异常:', err?.message || err);
    }
}

export async function handleOAuthCallback(request, env, kv) {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    if (error) {
        return htmlResponse(`<h3>授权失败</h3><p>${escapeHtml(error)}</p>`, 400);
    }
    if (!code || !state) {
        return htmlResponse('<h3>缺少 code 或 state</h3>', 400);
    }

    const stateData = await consumeOAuthState(kv, state);
    if (!stateData?.openid) {
        return htmlResponse('<h3>登录态已过期或无效，请回到 QQ 重新发送 login</h3>', 400);
    }

    const { clientId, clientSecret, redirectUri } = getOAuthClientConfig(
        env,
        url.origin
    );

    const tokenRes = await fetch(`${QQ_CONFIG.OAUTH_BASE}${QQ_CONFIG.OAUTH_TOKEN_PATH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            grant_type: 'authorization_code',
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: stateData.redirectUri || redirectUri,
        }),
    });

    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
        return htmlResponse(
            `<h3>换取令牌失败</h3><pre>${escapeHtml(JSON.stringify(tokenData, null, 2))}</pre>`,
            400
        );
    }

    const user = tokenData.user || {};
    const binding = {
        openid: stateData.openid,
        sub: user.sub ?? null,
        username: user.username || '',
        email: user.email || '',
        scope: tokenData.scope || '',
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token || '',
        expires_in: tokenData.expires_in || 600,
        targetType: stateData.targetType || 'c2c',
        groupOpenid: stateData.groupOpenid || '',
        boundAt: Date.now(),
    };

    await saveBinding(kv, stateData.openid, binding);

    // 群场景额外写入 group_openid -> binding 索引，供 type=group 主动推送校验
    if (binding.targetType === 'group' && binding.groupOpenid) {
        await saveGroupBinding(kv, binding.groupOpenid, {
            ...binding,
            memberOpenid: binding.openid,
            openid: binding.groupOpenid,
        });
    }

    const notifyTargetType = binding.targetType === 'group' ? 'group' : 'c2c';
    const notifyTargetId =
        notifyTargetType === 'group' ? binding.groupOpenid : binding.openid;

    const displayName =
        binding.username || (binding.sub ? `用户 ${binding.sub}` : '账号');

    const notifyContent =
        `账号 ${displayName} 登录成功，已绑定当前 QQ。\n` +
        `如需退出登录，请发送 logout。\n` +
        `如需获取 OpenID 及主动推送使用示例，请发送 myopenid。`;

    if (notifyTargetId) {
        try {
            await sendQQMessage(env, kv, {
                targetType: notifyTargetType,
                targetId: notifyTargetId,
                content: notifyContent,
            });
        } catch (err) {
            console.error('登录成功通知发送失败:', err?.message || err);
        }
    }

    return htmlResponse(
        `<h3>绑定成功</h3>` +
        `<p>账号：${escapeHtml(binding.username || String(binding.sub || ''))}</p>` +
        `<p>已尝试通过 QQ 向你发送登录成功通知。如需退出登录请发送 logout，如需获取 OpenID 及示例请发送 myopenid。</p>` +
        `<p>现在可以回到 QQ 了。</p>`
    );
}

function htmlResponse(html, status = 200) {
    return new Response(
        `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>QQ Bot 绑定</title></head><body>${html}</body></html>`,
        {
            status,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }
    );
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}