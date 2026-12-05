const path = require("path");
const fs = require("fs");
const webpack = require("webpack");
const CopyPlugin = require("copy-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const HtmlMinimizerPlugin = require("html-minimizer-webpack-plugin");
const pkg = require("./package.json");
const ESLintPlugin = require("eslint-webpack-plugin");

/** 极简 .env 解析（不引 dotenv）：KEY=VALUE、# 注释、可选引号 */
function readEnvFile(file) {
    if (!fs.existsSync(file)) return {};
    const out = {};
    for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith("#")) continue;
        const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(
            line,
        );
        if (!match) continue;
        let value = match[2].trim();
        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }
        out[match[1]] = value;
    }
    return out;
}

const fileEnv = readEnvFile(path.resolve(__dirname, ".env"));
// 环境变量优先，便于 CI 里 `QR_PAGE_APP_ID=... npm run build`
const QR_PAGE_APP_ID = process.env.QR_PAGE_APP_ID || fileEnv.QR_PAGE_APP_ID || "";
if (!QR_PAGE_APP_ID) {
    throw new Error(
        "[webpack] 缺少 QR_PAGE_APP_ID：请在 api-web-sdk/ay-account/.env 里设置" +
            "（或构建时用环境变量 QR_PAGE_APP_ID=... 传入）；该 appId 还必须加入服务端 ALLOWED_APP_IDS。",
    );
}

module.exports = (env, argv) => {
    const isProd = argv.mode === "production";

    return {
        entry: {
            main: "./src/main.js",
            login: "./src/login.js",
            qr: "./src/qr.js",
        },
        output: {
            path: path.resolve(__dirname, "dist"),
            filename: isProd ? "[name].min.js" : "[name].js",
            clean: true,
            iife: true,
            environment: {
                arrowFunction: true,
                const: true,
                destructuring: true,
                // dynamicImport: true,
                forOf: true,
                // module: true,
                optionalChaining: true,
                templateLiteral: true,
            },
        },
        optimization: {
            splitChunks: false,
            runtimeChunk: false,
            minimize: isProd,
            minimizer: isProd
                ? [
                      new TerserPlugin({
                          terserOptions: {
                              compress: { passes: 2, drop_console: false },
                              mangle: true,
                              format: { comments: false },
                          },
                          extractComments: true,
                          parallel: true,
                      }),
                      new CssMinimizerPlugin({ parallel: true }),
                      new HtmlMinimizerPlugin({
                          parallel: true,
                          minimizerOptions: {
                              collapseWhitespace: true,
                              removeComments: true,
                              removeRedundantAttributes: true,
                              useShortDoctype: true,
                              minifyCSS: true,
                              minifyJS: true,
                          },
                      }),
                  ]
                : [],
        },
        devtool: isProd ? false : "source-map",
        module: { rules: [] },
        plugins: [
            new ESLintPlugin({
                configType: "flat",
                extensions: ["js"],
                fix: !isProd,
                exclude: ["dist", "node_modules"],
                cache: true,
            }),
            new webpack.DefinePlugin({
                __AY_VERSION__: JSON.stringify(pkg.version),
                __AY_PRODUCE__: JSON.stringify(isProd),
                // 来自 .env（或环境变量）的二维码确认页 appId，不写死在仓库里；
                // 该值必须存在于服务端 ALLOWED_APP_IDS。
                __AY_QR_APP_ID__: JSON.stringify(QR_PAGE_APP_ID),
            }),
            new CopyPlugin({
                patterns: [
                    { from: "src/login.html", to: "login.html" },
                    { from: "src/demo.html", to: "demo.html" },
                    { from: "src/login.css", to: "login.css" },
                    {
                        from: "src/qr.html",
                        to: "qr.html",
                        transform: (content) =>
                            content
                                .toString("utf8")
                                .replaceAll("__AY_VERSION__", pkg.version),
                    },
                    { from: "src/qr.css", to: "qr.css" },
                    { from: "src/header-title.css", to: "header-title.css" },
                    { from: "src/toast.css", to: "toast.css" },
                    { from: "src/header-title.js", to: "header-title.js" },
                    { from: "src/toast-loading.svg", to: "toast-loading.svg" },
                    { from: "src/toast-error.svg", to: "toast-error.svg" },
                    { from: "src/icon", to: "icon" },
                ],
            }),
        ],
        stats: { preset: "minimal" },
    };
};
