# wkc2027 · 喜迎 2027

> **AI 编写声明：本应用的页面、组件与动画由 AI 编写。** 该声明只写在 README 中，页面上不出现「AI」字样。

安陆市涢东学校七年级（4）班「喜迎 2027」HTML 伪 PPT。入口是 `src/wk27/App.vue`，当前 `src/main.js` 的主机名规则是包含 `wk27` 时进入 `wkc2027`，页面标题为 `wk2027`。

## 演示方式

- 一屏一页，共 16 页。没有网站顶栏、圆点导航或节目单弹窗。
- **左下 Dock**：只有一个按钮，切换全屏 / 最小化。
- **右下 Dock**：上一页、页码、下一页；紧贴底部，尺寸按截图缩小，字号和图标不再抢页面主体。
- 翻页方式：右下 Dock、鼠标滚轮、`↑ ↓ ← →`、`PageUp / PageDown`、`Home / End`。翻页不再设置整体锁定，连续点击或连续按键会即时响应。
- 页面切换动画按目标页轮换：左右滑入、上下滑入、中间绽放、镜头推近。已去掉百叶帘。
- 全屏在 `document.documentElement` 上请求；全屏后滚轮、键盘和 Dock 点击照常工作。
- 键盘监听使用捕获阶段；即使焦点停在音频控件上，按上下左右键仍是翻页，不会被原生控件吃掉。
- 没有音频自动播放：点击音频播放器才播放；翻页时离开上一页会暂停并卸载上一页的音频。当前页无播放时，翻页不受音频影响。
- 视频页只看页面本身才会显示视频封面；**翻页永远只翻页，不会因为切到视频页就自动播放视频**。只有点击封面才展开播放器。

## 视频播放

- 封面图由 Cloudflare Media Transformations 生成：
  `https://fastcdn.undz.cn/cdn-cgi/media/mode=frame,time=0s,width=1280,format=jpg/<原视频地址>`。
  这取的是视频第 0 秒画面；`fastcdn.undz.cn` 已加入 Cloudflare Transformations 的允许来源，请求会返回 `image/jpeg`。封面加载失败时会退回到渐变色的节目封面，不影响进入页面。
- `components/VideoStage.vue` 自建了整套播放器 UI：中央播放键、播放 / 暂停、进度条、时间、静音、返回演示。`<video>` 不使用原生 `controls`。
- 点击封面时，使用 GSAP 的 **Flip 插件**（`gsap/Flip`，随 `gsap` 包自带，无需额外 npm 包）先把整屏播放器精确缩放/平移到封面的框上，再从页面里的封面框展开到整屏；展开过程中遮罩背景透明，原来的卡片框就是动画的起点，不会先变成一整屏黑底。开始播放后，返回演示 / Esc 会沿原路缩回封面。
- 播放器叠层用 `Teleport` 挂到 `body`，因此应用全屏时仍然在 `document.documentElement` 内；返回演示后恢复页面。
- 播放器内快捷键：`Esc` 收回，空格 / K 播放暂停，左右方向键快进快退 5 秒；自定义控件都有对应的按钮。

## 节目单页

`pages/ProgramGuidePage.vue` 是 Windows 任务切换器风格的循环卡片轮播：

- 初始停在第一个节目卡片。卡片只是预览，不可点击进入。
- 卡片按圆环距离排布在中心左右，首尾相接、无限循环。
- 一次拖动可以跨过任意张卡片：拖动多少就按比例移动多少，松手时吸附到当前最近的那一张。例如从第 1 张连续拖到第 7 张，会停在 07，不会只跳一张，也不会绕回 02。
- 拖动支持鼠标和触屏；页面底部保留上一张 / 下一张小圆按钮，也可无限循环。
- 页面不再写说明句或提示句，只有「节目单」标题、卡片和页码切换控件。

## 页面与动画

每一页在 `src/wk27/pages/` 中都是独立 Vue 组件，自带模板、`<style scoped>` 和 GSAP 时间线：

- `CoverPage.vue`：HAPPY NEW YEAR / 2027 封面，去掉了黄色“七四”小方框
- `ProloguePage.vue`：序章，去掉了 12 个节目 / 12 次掌声 / 1 个舞台的统计块；横幅换成完整节目名与更长的一句话
- `ProgramGuidePage.vue`：循环卡片节目单
- `Program01Page.vue`～`Program12Page.vue`：十二个节目页，每页独立配色、版式和动画
- `FinalePage.vue`：墨绿星光尾声；没有按钮、校名和年份落款

节目页不再每行都写「七（4）班」：表演者直接写姓名或小组。类型只保留标题上方的类型徽章，不再在节目号后面重复一遍；之前跟在类型后面的那些很小、很文艺的短句已删除。`节目 07` 的《奏鸣曲》标题恢复为横排。没有事实依据的抒情句大多已移除，保留的只有《少年中国说》原文引句。

`composables/usePageGsap.js` 只在 `onMounted` 创建 `gsap.context()` 和页面时间线，`onUnmounted` 中断观察器并 `revert()`。时间线统一 `timeScale(1.15)`，整体入场比上一版快约 15%。星环、灯光、琴键、鼓面、纸飞机等背景循环在对应元素入场后立即开始，不等整页内容演完；例如节目 09 的聚光灯约 1.25 秒后就来回摆动。

插件使用：

- `gsap/Flip`：视频框从节目封面位置展开到整屏，以及关闭时缩回封面。
- `gsap/SplitText`：`ProloguePage.vue` 的标题逐字入场；组件卸载时调用 `revert()` 还原 DOM。
- 两个插件都随 `gsap` 主包提供，不需要再安装独立的 npm 包。

## 自建 UI 与亮色主题

- 图标统一使用全局 `<my-icon>`（`src/shared/MyIcon.vue`），没有自建 SVG 图标组件。
- `src/wk27` 内没有 Varlet 组件、样式入口或变量。
- 全局 `color-scheme` 固定为亮色；所有音频、视频控件和 `<video>` 自身都不再写 `color-scheme: dark`。
- 节目页统一用更宽的容器（最大 1480px）、更小的顶部留白、更大的主视觉和更易读的说明文字；小标签和页脚提示文字已至少放大到可读尺寸。节目 02 的时钟改成了完整的表盘：外圈刻度、12/3/6/9 数字、指向 12:05 的时分针和单独「5 分钟」标签。

## 替换节目

1. 在对应 `pages/ProgramXXPage.vue` 的 `<script setup>` 顶部替换 `audio` 或 `video` 地址；标题、类型、表演者直接改模板。
2. 同步改 `pages/ProgramGuidePage.vue` 的 `guideItems`（12 张卡片的标题、类型、姓名、色系）。
3. 视频页使用 `<VideoStage :video="video" title="..." />`，无需额外的打开事件。
4. 页数不变时不需要动 `App.vue` 的 `slides` 列表；如果增删页面，同步改 `App.vue` 的导入与 `slides` 数组。

## 运行命令

在 `api-vue` 目录执行（本机是 `D:\backup\000.ay-api\api-vue`）：

```powershell
cd D:\backup\000.ay-api\api-vue
npm install
npm run dev
```

生产构建：

```powershell
cd D:\backup\000.ay-api\api-vue
npm run build
```

`gsap@^3.15.1` 已写进 `package.json` 和 `package-lock.json`，`Flip` 插件直接使用安装包里的 `gsap/Flip` 入口，不需要新增依赖。构建产物沿用 Vite 配置输出到上级 `api-assets` 目录。

## 域名

`src/main.js` 当前规则是主机名包含 `wk27` 时进入 `wkc2027`，页面标题为 `wk2027`。例如 `wk27-dev.undz.cn` 会进入本页面。DNS 和反向代理配置在仓库之外。Cloudflare Transformations 已把 `fastcdn.undz.cn` 加入允许来源；以后若移除该来源，封面图会 403 并退回渐变封面。
