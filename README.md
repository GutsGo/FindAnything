# FindAnything

一张图纸式的新标签页：时钟、天气、今日、收藏、资讯，一屏之内，不滚动。
原来的索引字墙没有丢，收在 `wall.html`，从收藏面板右下角的「字墙 ↗」进。

- 纯静态，无后端、无账号、无追踪，数据全在本机
- Vite + Vue 3 + pnpm；两个入口共用一份产物
- 十二栏模数（末尾四栏略窄，右栏收在 30.5% 而不是三分之一），七个面板各带编号；刻度尺不是装饰，它就是那个网格
- 收藏大屏 4×4、常规 3×3；格子数固定，多出来的翻卷
- 所有跳转都在新标签页打开；删除一律二次确认
- 双主题（跟随系统，可手动切），记住上次选择
- 全键盘可用

## 两种装法，一份产物

```bash
pnpm install
pnpm build          # 产物在 dist/
```

**当网页用**：`dist/` 扔到任意静态托管，或者直接把 `index.html` 设成主页。

**当扩展用**（能直读 RSS，不受跨域限制）：

1. 打开 `chrome://extensions`
2. 右上角开「开发者模式」
3. 「加载已解压的扩展程序」→ 选 `dist/`
4. 新开的标签页就是它了

`public/manifest.json` 里 `chrome_url_overrides.newtab` 指向 `index.html`，
`public/background.js` 是代取 RSS 的 service worker，两个文件构建时一起进 `dist/`。
没配图标是有意的：不给工具栏留按钮，它只在新标签页出现。

## 七个面板

| 号 | 面板 | 干什么 | 增删改 |
| --- | --- | --- | --- |
| 01 | 时钟 | 本地时间、第几周、下一件待办 | — |
| 02 | 天气 | 当天读数 + 七天柱状（共用一个基线，今天朱红） | 点城市名改城市，`◎` 定位 |
| 03 | 今日 | 日期 + 待办，一条没有时给空态卡 | `N` 新增，点方框勾掉，双击改名 |
| 04 | 搜索 | 像地址就直接去，否则交给引擎 | `Tab` 换引擎 |
| 05 | 收藏 | 大屏 4×4、常规 3×3，翻卷不滚动 | `+` 弹窗加一条（带类别），`↓` 导入书签 HTML |
| 06 | 资讯 | 一列竖排，从上往下扫 | 右上角刷新 |
| 07 | 本周 | 七天横排，有安排的日子打红点 | 跟着待办日期走 |

本周条的数据来自待办的日期，不编假日程：那天没有待办，就是一条干净的横线。

## 键盘

| 键 | 动作 |
| --- | --- |
| `1`–`9` | 打开当前卷的第 N 个收藏（16 格时 `0` 是第十个） |
| `[` `]` | 上一卷 / 下一卷 |
| `/` 或 `⌘K` | 跳到搜索框 |
| `N` | 记一条待办 |
| `A` | 加一条收藏（弹窗，可设类别） |
| `T` | 明暗切换 |
| `?` | 键位表（也可以直接开 `index.html#keys`）|
| `Esc` | 关浮层 / 离开输入框 |

## 收藏：格子数是固定的，卷数不是

一屏的格子数由窗口决定：宽 ≥ 1360 且高 ≥ 820 给 16 格（4×4），否则 9 格（3×3）。
多出来的条目不会把格子挤小，也不会让页面滚动，而是翻到第二卷：
数字键永远对应当前这一卷，收藏再多也不会把肌肉记忆弄丢。

加一条走弹窗：名字、网址、类别三行。类别可以点已有标签，也可以直接敲一个新的；
不选就按域名猜。删除要过一道确认——先问，再删，删完还能撤。

导入走浏览器导出的书签 HTML（Chrome：书签管理器 → 右上角 ⋮ → 导出书签）：

- 每个文件夹变成一卷；单卷超过九条自动续卷（页眉显示 `技术 2/3`）
- 没有归到文件夹的条目进「未分类」
- 同一个 URL 只收一次，反复导入同一份文件不会翻倍
- `javascript:`、`chrome://` 这类假链接直接丢掉

解析器在 `src/newtab/lib/parseBookmarks.js`，`scripts/parse-test.html` 是它的实测页
（`pnpm dev` 后开 `/scripts/parse-test.html`，八项断言全绿才算过）。

## 天气与资讯：为什么两种形态能力不同

天气走 Open-Meteo，免 key、带 CORS，两种形态都能直接取。定位只在点 `◎` 时才请求权限——
新标签页每开一次就弹权限，是最快让人卸掉一个扩展的办法。

资讯不一样，这是「双出口」唯一不对等的地方：

- **扩展形态**：`background.js` 代取 RSS。域名写在 `host_permissions` 里，
  请求从 service worker 发出，跨域这件事根本不发生。
- **网页形态**：RSS 基本都不带 CORS 头，页面里 fetch 会被拦，只能退到带 CORS 的
  兜底源（HN 的 Algolia 接口）。面板页眉会写明当前是 `RSS` 还是「网页模式 · 兜底源」，
  免得让人以为是自己的源挂了。

换源改 `src/data/feeds.js`；新域名记得同步加进 `public/manifest.json` 的 `host_permissions`，
否则扩展也拿不到。

## 数据存在哪

全部在 `localStorage`，键名统一 `fa.` 前缀：

| 键 | 内容 |
| --- | --- |
| `fa.todos.v1` | 待办 |
| `fa.bookmarks.v1` / `.cursor.v1` | 收藏分卷 / 当前卷 |
| `fa.weather.v1` | 城市坐标与上次读数（20 分钟缓存）|
| `fa.feed.v1` | 上次抓到的资讯（15 分钟缓存）|
| `fa.theme` / `fa.engine` | 主题 / 搜索引擎 |

为什么不用 `chrome.storage`：它是异步的，等一个 `await` 回来再画，新标签页会先闪一下空壳。
`localStorage` 是同步的，首帧就是终态。代价是清缓存会丢。

## 结构

```
index.html              新标签页（扩展的 newtab 指向它）
wall.html               索引字墙（原来的页面）
src/
  entries/              两个入口，各自挂一个 App
  newtab/
    NewTab.vue          骨架：12 栏网格、键盘、页脚
    newtab.css          面板样式（全部取自 base.css 的 token）
    components/         七个面板 + Panel 外壳 + 键位表
    lib/                todos / bookmarks / weather / feed / settings / 解析器
  data/sites.js         站点数据（收藏第一卷的种子）
  data/feeds.js         资讯源
  App.vue               字墙页
  styles/base.css       设计令牌（两套主题）与基础排版
public/
  manifest.json         MV3 清单
  background.js         代取 RSS 的 service worker
  marks/                站点标记（64px PNG）
scripts/fetch-marks.sh  重新抓 favicon
PRODUCT.md              产品事实
DESIGN.md               设计系统与令牌
design-demos/           方向稿与截图（决策记录见 directions-newtab.md）
```

## 加一个站点

只改 `src/data/sites.js`。新装的话它会进收藏第一卷；已经有本地收藏了，
页内 `+` 加一条更快，不用重新构建。

```js
{
  id: 'lilt',              // 唯一标识
  code: 'LT',              // 图版上的两字代码
  name: 'Lilt',            // 大字标题
  cat: 'read',             // read | search | knowledge | tool
  hue: 262,                // OKLCH 色相 0–360
  url: 'https://…',
  note: '一句话说明，写清它是干什么的',
  tag: '阅读 · 查词 · 复习',
}
```

## 部署

`pnpm build` 之后把 `dist/` 丢到任意静态托管即可。Cloudflare Pages：

- Build command: `pnpm build`
- Output directory: `dist`
- 环境变量：`NODE_VERSION=22`

`vite.config.js` 里 `base: './'`，放子路径或 `chrome-extension://` 下都能直接跑。

## 一点说明

- 索引字墙里每个条目「已到访」会在本机记一笔，编号上划一道线，不上传。
- 无外部字体请求：Archivo、Newsreader、Geist Mono 随构建打包，中文走系统字体。
- 没有圆角、没有毛玻璃、没有卡片阴影。这套墨纸加发丝线的系统一旦沾上那些，第二天就变成别的软件。
