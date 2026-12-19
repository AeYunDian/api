// src/services/qqpusher/kvStore.js

import { createKvStore } from '../../shared/kvWithD1.js';
import { KV_KEYS, TTL } from './config.js';

const GROUP_BIND_PREFIX = 'qq:bind_group:';

export function getKv(env) {
    return createKvStore(env.db);
}

export async function getJson(kv, key) {
    const raw = await kv.get(key);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export async function putJson(kv, key, value, expirationTtl) {
    return kv.put(key, JSON.stringify(value), {
        expirationTtl: expirationTtl || TTL.BIND_INFO,
    });
}

// ================= 用户/成员绑定 =================

export async function getBinding(kv, openid) {
    return getJson(kv, KV_KEYS.BIND_PREFIX + openid);
}

export async function saveBinding(kv, openid, bindingData) {
    return putJson(kv, KV_KEYS.BIND_PREFIX + openid, bindingData, TTL.BIND_INFO);
}

export async function deleteBinding(kv, openid) {
    return kv.delete(KV_KEYS.BIND_PREFIX + openid);
}

// ================= 群绑定索引 =================

export async function getGroupBinding(kv, groupOpenid) {
    return getJson(kv, GROUP_BIND_PREFIX + groupOpenid);
}

export async function saveGroupBinding(kv, groupOpenid, bindingData) {
    return putJson(
        kv,
        GROUP_BIND_PREFIX + groupOpenid,
        bindingData,
        TTL.BIND_INFO
    );
}

export async function deleteGroupBinding(kv, groupOpenid) {
    return kv.delete(GROUP_BIND_PREFIX + groupOpenid);
}

// ================= OAuth State =================

export async function saveOAuthState(kv, state, data) {
    return putJson(
        kv,
        KV_KEYS.OAUTH_STATE_PREFIX + state,
        data,
        TTL.OAUTH_STATE
    );
}

export async function consumeOAuthState(kv, state) {
    const key = KV_KEYS.OAUTH_STATE_PREFIX + state;
    const data = await getJson(kv, key);
    if (data) {
        await kv.delete(key);
    }
    return data;
}