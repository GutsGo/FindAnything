# FindAnything

一份个人站点索引：把自己做的九个站排成一张图版，一屏看全，点一下就走。

- 纯静态，无后端、无账号、无追踪
- Vite + Vue 3 + pnpm，产物约 300 KB
- 英文一律排衬线（Newsreader），中文不排衬线
- 界面图标只用 Lucide，界面没有表情符号；每个站自己的头像（favicon）单独当「标记」用
- 站点标记是本地 PNG，页面不向任何第三方要图
- 双主题（默认深色），记住上次选择
- 全键盘可用，深浅两套都过对比度检查

## 跑起来

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # 产物在 dist/
pnpm preview
```

## 加一个站点

只改一个文件：`src/data/sites.js`。

```js
{
  id: 'lilt',              // 唯一标识，也是 ?s=lilt 深链的键
  code: 'LT',              // 图版上的两字代码
  name: 'Lilt',            // 大字标题
  cat: 'read',             // read | search | knowledge | tool
  hue: 262,                // 图版色相，OKLCH 度数 0–360
  url: 'https://…',
  icon: 'BookOpenText',    // Lucide 组件名，见 src/components/icons.js
  mark: 'marks/lilt.png',  // 站点自己的 favicon（可选），放 public/marks/
  note: '一句话说明，写清它是干什么的',
  tag: '阅读 · 查词 · 复习', // 图版上的细分标签
}
```

`mark` 一栏可以省：没有它，图版左上角就用 `icon` 的 Lucide 字形顶上，不会留下空框。

分类改 `categories` 数组即可，图例和筛选会自动跟着变，计数从数据里算，不用手写。
新增分类颜色不满意就调 `hue`：色块、行首色标、选中行的画线都从这一个数派生。

## 站点标记（favicon）

图版左上角那块反白的小方块是站点自己的图标，不是画出来的。七个站各存了一张 64px PNG 在 `public/marks/`，随构建一起发布，首屏不额外请求任何第三方。

要重新抓一遍（站点换图标时才需要）：

```bash
./scripts/fetch-marks.sh            # 只刷 sites.js 里已经声明了 mark 的
./scripts/fetch-marks.sh pixseek    # 点名一个新条目，把标记建起来
```

脚本按「页面声明的 icon → /favicon.svg → .png → .ico → apple-touch-icon」的顺序试，用 `sips` 统一成 64px PNG。中国大陆网络下 `*.workers.dev` 与 google 的图标服务都不通，那两个站的图是从本地项目源码里取的 `public/favicon.*`。

两条人工判断，脚本替不了：

- **图标里带字就别直接用**。Factopia 的标识带一行站名，缩到 22px 只剩一团糊，所以裁掉了下面三分之一，只留树。
- **只挂框架默认图标就别挂**。Knowledge Play 和 GrowthOS 的 favicon 至今还是 Next.js 的默认三角，贴上去等于在图版上打一个别人的广告，于是这两个保留 Lucide（`Layers` / `Sprout`），字形直接印在色块上，不留反白方框。数据里那两处注释写明了原因。

## 键盘

| 键 | 动作 |
| --- | --- |
| `/` 或 `⌘K` | 聚焦检索 |
| `↑` `↓` | 在上一条 / 下一条之间移动 |
| `Enter` | 打开当前条目（新标签页） |
| `Esc` | 清空检索与筛选 |

深链：`?s=geolab` 直接把某一条置为当前图版，方便收藏或分享。

## 部署

`pnpm build` 之后把 `dist/` 丢到任意静态托管即可。Cloudflare Pages 推荐配置：

- Build command: `pnpm build`
- Output directory: `dist`
- 环境变量：`NODE_VERSION=22`

`vite.config.js` 里 `base: './'`，放在子路径（例如 `example.com/index/`）下也能直接跑。

## 为什么把站点写在代码里

九个条目、一年改两三次，数据文件是最省事的方案：类型清晰、随构建一起发布、不会被接口拖慢首屏，也不需要为它维护一个数据库。

真要「不重新构建就能改」，再上这两条路之一，都不必动前端结构：

1. **一个 JSON 文件**：把 `sites` 移到 `public/sites.json`，运行时 `fetch` 一次，改了文件重新上传即可（仍然是一次发布，但不用跑构建）。
2. **Cloudflare KV / D1**：加一个只读的 `/api/sites` Worker，前端换成 `fetch`，就能在任意设备上改列表。代价是多一个后端要维护。

## 结构

```
src/
  data/sites.js        站点数据（唯一需要日常改的文件）
  components/
    Masthead.vue       标题、导语、分类图例（图例即筛选）
    ControlBar.vue     检索框、计数、主题开关
    SiteIndex.vue      索引行：色标、编号、名称、说明、分类
    PlatePanel.vue     图版：色块、名称、说明、打开 / 复制
    icons.js           Lucide 图标映射
public/marks/          七张站点标记（64px PNG）
scripts/fetch-marks.sh  重新抓 favicon
  styles/base.css      设计令牌（两套主题）与基础排版
  App.vue              状态：检索、筛选、当前条目、键盘、已到访
PRODUCT.md             产品事实
DESIGN.md              设计系统与令牌
```

## 一点说明

- 每个条目「已到访」会在本机记一笔（localStorage `fa.visited`），编号上划一道线，不上传。
- 站点说明是按各站的实际内容写的，不是营销文案；改一行就能换成你自己的说法。
- 无外部字体请求：Archivo、Newsreader、Geist Mono 随构建打包，中文走系统字体（PingFang / 微软雅黑）。
