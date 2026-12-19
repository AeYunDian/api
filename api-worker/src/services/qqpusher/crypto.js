// src/services/qqpusher/crypto.js

export function bufToHex(buf) {
    return [...new Uint8Array(buf)]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
}

/**
 * 官方规则：secret 重复拼接直到 >= 32 字节，截取前 32 字节作为 Ed25519 seed
 */
async function getEd25519PrivateKey(appSecret) {
    let seed = appSecret;
    while (seed.length < 32) {
        seed += appSecret;
    }
    seed = seed.slice(0, 32);

    const seedBytes = new TextEncoder().encode(seed);
    // Ed25519 PKCS#8 v1 前缀（16 字节）+ 32 字节 raw seed
    const pkcs8Prefix = new Uint8Array([
        0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06,
        0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
    ]);

    const pkcs8 = new Uint8Array(pkcs8Prefix.length + seedBytes.length);
    pkcs8.set(pkcs8Prefix, 0);
    pkcs8.set(seedBytes, pkcs8Prefix.length);

    return crypto.subtle.importKey(
        'pkcs8',
        pkcs8,
        { name: 'Ed25519' },
        false,
        ['sign']
    );
}

/**
 * 计算 op 13 回调地址验证签名
 * @param {string} eventTs
 * @param {string} plainToken
 * @param {string} appSecret
 * @returns {Promise<string>} hex signature
 */
export async function signCallbackValidation(eventTs, plainToken, appSecret) {
    const privateKey = await getEd25519PrivateKey(appSecret);
    const msg = new TextEncoder().encode(eventTs + plainToken);
    const sigBuf = await crypto.subtle.sign('Ed25519', privateKey, msg);
    return bufToHex(sigBuf);
}

/**
 * 生成 URL 安全的随机 state
 */
export function generateStateToken() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return bufToHex(bytes);
}