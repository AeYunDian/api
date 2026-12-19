// src/services/qqpusher/push.js

import { sendQQMessage } from './qqApi.js';
import { getBinding, getGroupBinding } from './kvStore.js';

/**
 * GET /send?type=c2c|group&openid=xxx&content=hello
 * c2c 时 openid 为用户 openid
 * group 时 openid 为 group_openid
 */
export async function handlePush(request, env, kv) {
    if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);
    const openid = url.searchParams.get('openid');
    const type = (url.searchParams.get('type') || 'c2c').toLowerCase();
    const content =
        url.searchParams.get('content') ??
        url.searchParams.get('msg') ??
        url.searchParams.get('text');

    if (!openid || !content) {
        return new Response('Bad Request: missing openid or content', { status: 400 });
    }

    if (type !== 'c2c' && type !== 'group') {
        return new Response('Bad Request: type must be c2c or group', { status: 400 });
    }

    const binding =
        type === 'group'
            ? await getGroupBinding(kv, openid)
            : await getBinding(kv, openid);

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
        });
        return new Response('OK', { status: 200 });
    } catch (err) {
        return new Response(`Error: ${err?.message || err}`, { status: 500 });
    }
}