// src/services/qqpusher/qqPusher.js

import { getKv } from './kvStore.js';
import { handleQQWebhook } from './callback.js';
import { handleOAuthCallback } from './oauth.js';
import { handlePush } from './push.js';

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const pathname = url.pathname;
        const kv = getKv(env);

        // 1. OAuth 账号绑定回调
        if (pathname === '/bind/callback' || pathname === '/oauth/callback') {
            return handleOAuthCallback(request, env, kv);
        }

        // 2. QQ Webhook 回调（兼容 /1906754362/callback 这种带前缀路径）
        if (pathname.endsWith('/callback')) {
            return handleQQWebhook(request, env, kv);
        }

        // 3. 主动发送接口（GET 纯文本 + 查询参数 key 校验）
        if (pathname === '/send' || pathname === '/push') {
            return handlePush(request, env, kv);
        }

        return new Response('Not Found', { status: 404 });
    },
};