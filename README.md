# 数字华容道 · 给小学生的练习版

一个纯前端的数字华容道（8-puzzle / 15-puzzle）小游戏。电脑上开一个端口，手机连同一个 Wi-Fi 就能打开浏览器一起练；也可以直接部署到 GitHub Pages。

- 3 × 3 入门、4 × 4 进阶
- 每局 5 题，每题独立倒计时、独立计分
- 记录每一步和每题用时，结算页可看正确 / 错误题目
- 6 关「新手上路」互动教程：演示 + 自己动手 + 一步提示
- 汉字上方标拼音（可一键关掉），页面朗读（浏览器语音，可一键关掉），给还认不全字的小朋友
- 手机触屏滑动、电脑方向键 / WASD、鼠标点击都支持
- 棋盘可配置：3 × 3 默认 90 秒，4 × 4 默认 5 分钟，另有 60 秒冲刺档
- 数据只存在浏览器 localStorage，不上传

## 技术栈

- Vite 8 + React 19 + TypeScript
- 原生 CSS（CSS 变量 + Grid + 过渡动画），没有 UI 框架
- 自写 hash 路由，方便以后套进小程序或静态托管
- Vitest 单元测试；playwright-core + 本机 Edge 做截图和端到端检查

游戏规则、随机生成、BFS 求解、计分、存储都在 `src/core` 和 `src/storage` 里，是不依赖 DOM 的纯 TypeScript，方便以后复用到微信小程序。

## 本地运行

需要 Node.js 22+（开发时用的是 Node 24/26）。

```bash
npm ci
npm run dev
```

打开 http://localhost:5173 。

### 手机访问（同一个 Wi-Fi）

```bash
npm run dev -- --host
```

终端会显示 `Network: http://192.168.x.x:5173/`，在手机浏览器里输入这个地址即可。

如果手机打不开：

1. 确认电脑和手机连的是同一个 Wi-Fi（不要一个连 5G、一个连访客网络）。
2. Windows 防火墙弹窗里允许 Node.js 访问「专用网络」。
3. 用 `ipconfig` 看电脑的 IPv4 地址，确认和终端里的 Network 地址一致。

想在手机上测试生产构建：

```bash
npm run build
npm run preview -- --host
```

## 测试与构建

```bash
npm run test:run   # 单元测试
npm run lint       # oxlint
npm run build      # tsc -b && vite build
```

本地预览构建结果：`npm run preview`。

## 部署到 GitHub Pages

仓库已经带好 `.github/workflows/deploy.yml`：

1. 推送到 `main` 分支。
2. 在 GitHub 仓库的 **Settings → Pages → Build and deployment** 里，把 Source 选成 **GitHub Actions**。
3. Actions 会跑测试、构建，并发布到 `https://<用户名>.github.io/numslide/`。

`vite.config.ts` 会自动读取 `GITHUB_REPOSITORY`，把资源基路径设成 `/<仓库名>/`；本地仍然是根路径。如果部署到自定义域名或子路径，可以用 `VITE_BASE` 覆盖：

```bash
VITE_BASE=/numslide/ npm run build
```

路由使用 hash（`#/play?...`），静态托管不需要额外的 404 重写规则。记录按域名存在浏览器里，换域名不会带走旧记录。

## 玩法与计分

- 闯关模式：一局 5 题，难度由易到难；每题倒计时结束即判为未完成。
- 自由练习：不限时，只记录用时和步数，可以随时重开；3 × 3 可以看一步提示，4 × 4 给文字建议。
- 每题 20 分 = 完成 12 分 + 时间 4 分（按剩余时间比例）+ 步数 4 分。
  - 3 × 3 按 BFS 最优步数分档：≤ 1.2 倍得 4 分，≤ 1.5 倍得 3 分，≤ 2 倍得 2 分，否则 1 分。
  - 4 × 4 按参考步数 90 / 120 / 160 分档。
- 一局满分 100 分；结算页分「正确题目 / 错误题目」两个标签，点每一题可以看到起始棋盘、用时、步数和得分。

记录存在 `localStorage` 的 `numslide:sessions:v1`，设置存在 `numslide:settings:v1`，最多保留最近 50 局。

## 教程

教程不是把视频嵌进来，而是用同一套棋盘做的 6 关互动课，每关都有「演示给我看 / 我来试试 / 看一步提示」：

1. 先认识棋盘：数字只能滑进相邻空格
2. 记住目标样子：1–8 从左到右、从上到下
3. 把 1 送回家
4. 排好 1 和 2
5. 排好第一行：用「借位」把 3 转进去
6. 完整挑战：看一遍 20 步演示，再自己来

演示路径是离线用 BFS 算好、写进 `src/core/tutorial-data.ts` 的；`scripts/gen-tutorial.mjs` 可以重新生成，`tests/tutorial.test.ts` 会验证每一步都合法并真的到达目标。外部视频（B 站等）适合当补充，但不内嵌，避免广告、失效和版权问题。

## 语音与拼音

给还认不全字的小朋友准备的两件事，设置页都能单独关掉：

- **拼音标注**：所有界面文字用 `<ruby>` 在汉字上方标读音。字典和分词在 `src/core/pinyin.ts`（约 400 个汉字 + 「挑战 / 漂亮 / 着急」这类多音词），`RubyText` 组件负责渲染。`html[data-pinyin='off'] rt { display: none }` 负责一键隐藏，关掉后排版会回到原来的紧凑样式。
- **语音朗读**：教程页进入就朗读本课标题、要点，点按钮、走错、完成时也会提示；游戏页朗读题目开始、提示和完成；结算页朗读成绩；其它页顶部有 🔊 按钮可以随时重读。用的是浏览器自带 `speechSynthesis`（`src/app/speech.ts`），不需要联网也不需要音频文件，找不到中文语音时会用系统默认声音。iOS 需要先点一下页面才会出声，这是浏览器自己的限制。

新增文字时记得跑 `npm run test:run`：`tests/pinyin.test.ts` 会扫描 `src` 里每个汉字，字典里漏了会直接报出来。

## 目录结构

```
src/
  core/          纯 TS：棋盘规则、随机生成、3×3 BFS 求解、计分、教程数据、拼音字典
  storage/       localStorage 适配器、记录、设置
  app/
    components/  Board（棋盘）、MiniBoard（结算页小棋盘）、RubyText（拼音）、SpeakButton（朗读）
    screens/     Home / Game / Result / Records / Settings / Tutorial
    styles/      各页面 CSS
    router.ts    hash 路由
    speech.ts    浏览器语音朗读封装
  styles/        全局变量与基础样式
tests/           Vitest 单元测试
scripts/         截图、端到端、教程数据生成脚本
```

## 以后上微信小程序

`src/core` 不碰 DOM，可以直接复用；需要重写的是页面层（Taro / uni-app 的组件与 WXSS），以及把 `src/storage/browser.ts` 换成 `wx.getStorageSync` 适配器。路由也应该换成小程序页面栈。当前实现刻意没有用 react-router、没有依赖 `window` 做游戏逻辑，就是为了这一步。

## 说明

- 这是给小学生的练习工具，不是竞速排行产品；没有账号、没有服务端。
- 4 × 4 暂时只给文字建议，不做最优步数提示和自动演示；3 × 3 有完整 BFS。
- 代码按小步提交，核心逻辑有单元测试；UI 用真实浏览器截图检查。
