// src/services/qqpusher/push.js

import { sendQQMessage } from './qqApi.js';
import { getBinding } from './kvStore.js';

/**
 * GET /send?key=xxx&type=c2c|group&openid=xxx&content=hello
 * 纯文本发送接口，key 与 env.KEY 比对，且 openid 必须已绑定/已登录
 */
export async function handlePush(request, env, kv) {
    if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);
    const key = url.searchParams.get('key');
    const openid = url.searchParams.get('openid');
    const type = (url.searchParams.get('type') || 'c2c').toLowerCase();
    const content =
        url.searchParams.get('content') ??
        url.searchParams.get('msg') ??
        url.searchParams.get('text');

    if (!env.KEY || key !== env.KEY) {
        return new Response('Unauthorized', { status: 401 });
    }

    if (!openid || !content) {
        return new Response('Bad Request: missing openid or content', { status: 400 });
    }

    if (type !== 'c2c' && type !== 'group') {
        return new Response('Bad Request: type must be c2c or group', { status: 400 });
    }

    // 判断该 openid 是否存在绑定记录（是否登录）
    const binding = await getBinding(kv, openid);
    if (!binding) {
        return new Response('Forbidden: openid not bound or not logged in', {
            status: 403,
        });
    }

    try {
        await sendQQMessage(env, kv, {
            targetType: type,
            targetId: openid,
            content,
            // 主动消息不带 msgId
        });
        return new Response('OK', { status: 200 });
    } catch (err) {
        return new Response(`Error: ${err?.message || err}`, { status: 500 });
    }
}