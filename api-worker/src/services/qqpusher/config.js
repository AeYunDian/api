// src/services/qqpusher/config.js

export const QQ_CONFIG = {
    API_BASE: 'https://api.bot.qq.com',
    TOKEN_URL: 'https://bots.qq.com/app/getAppAccessToken',

    OAUTH_BASE: 'https://online.undz.cn',
    OAUTH_AUTHORIZE_PATH: '/api/oauth/authorize',
    OAUTH_TOKEN_PATH: '/api/oauth/token',
    OAUTH_DEFAULT_SCOPE: 'openid profile',
};

export const KV_KEYS = {
    BOT_TOKEN: 'qq:bot:access_token',
    BIND_PREFIX: 'qq:bind:',
    OAUTH_STATE_PREFIX: 'qq:oauth:state:',
};

export const TTL = {
    BOT_TOKEN_SAFE_MARGIN: 120, // 提前 120 秒过期
    OAUTH_STATE: 600,           // OAuth state 10 分钟
    BIND_INFO: 365 * 86400 * 3,     // 绑定信息 3 年
};

export function getOAuthClientConfig(env, requestOrigin) {
    const redirectUri =
        env.QQ_OAUTH_REDIRECT_URI ||
        `${requestOrigin}/bind/callback`;

    return {
        clientId: env.QQ_OAUTH_CLIENT_ID || env.QQ_BOT_APPID || 'qqpusher',
        clientSecret: env.QQ_OAUTH_CLIENT_SECRET || '',
        redirectUri,
        scope: env.QQ_OAUTH_SCOPE || QQ_CONFIG.OAUTH_DEFAULT_SCOPE,
    };
}