---
name: FindAnything
description: A hairline type wall — nine serif names on one screen, one ink band for the name you are on.
colors:
  paper: "oklch(96.4% 0.0025 110)" # 冷白纸，不是奶油色
  ink-carbon: "oklch(23.5% 0.012 110)"
  ink-2: "oklch(40% 0.012 110)"
  ink-3: "oklch(46.8% 0.012 110)"
  night: "oklch(17.8% 0.006 150)"
  night-lift: "oklch(21.2% 0.007 150)"
  bone: "oklch(93.6% 0.009 92)"
  band-dark: "oklch(89.5% 0.008 92)" # 深色主题下的反白行
  vermilion: "oklch(54.5% 0.168 38)"
typography:
  name:
    fontFamily: '"Newsreader Variable", Georgia, "Songti SC", serif'
    fontSize: "clamp(1.85rem, 4.5vw, 4.15rem)"
    fontWeight: 500 # 可变轴 200–800，指针靠近时压到 800
    lineHeight: 0.92
    letterSpacing: "-0.026em"
  note:
    fontFamily: '"Archivo Variable", "PingFang SC", sans-serif'
    fontSize: "0.875rem"
    lineHeight: 1.65
  number:
    fontFamily: '"Geist Mono Variable", ui-monospace, monospace'
    fontSize: "0.75rem"
    letterSpacing: "0.1em"
---

## 一句话

一屏九行，行就是条目：序号、名字、说什么、归哪一类。名字用衬线排到最大，
其余全部缩到 12–14px；选中哪一行，哪一行整条反白成墨带。

前一版「printed plate index」被否掉了：跨页图版适合让人慢慢看，不适合每天点一次就走。

## 骨架

```
┌ 220 ─┬──────────────────────────────────────────────┐
│ 品牌  │ 01  Lilt          说明两行        READING     │
│ 说明  │──────────────────────────────────────────────│
│ 分类  │ 02  PanSou        说明两行        SEARCH      │
│      │──────────────────────────────────────────────│
│ 空    │ 03  GeoLab        ……                          │
│      │──────────────────────────────────────────────│
│ 编号  │ 04  GrowthOS                                  │
│ 打开  │──────────────────────────────────────────────│
│ 检索  │ 05  Knowledge Play                            │
│ 键位  │──────────────────────────────────────────────│
└──────┴──────────────────────────────────────────────┘
```

- 左栏 220px 固定：品牌、卷切换（只有多卷时才出现）、一句话、分类（带计数，只列
  当前卷里真有的）、当前条目编号与标签、「打开」按钮、检索、快捷键、主题开关。
  中间那段留白是有意的，不填。
- 右栏行高恒定 = 字墙高度的九分之一（`flex: 0 0 calc(100% / 9)`）：九条正好一屏。
  超过九条不压行，而是往下滚，右边缘一条书口刻度标出当前是哪一段（见「扩展」）。
- 不足九条时（筛选后，或这一卷本来就少），右下角落一枚极淡的页码（`05`、`02 / 09`）。
- 行内栅格 `46px | 1fr | 300px | 186px`：序号右对齐，名字占满中间，
  说明定宽，第四列靠右（网页放分类与域名，应用放平台与版本状态）。
  九行之间只有 1px 发丝线。

## 扩展

行高不是固定 px，是「字墙高度的九分之一」。这条定了扩容的规则：**一屏只放九条**，
多的不压缩，用两种办法接住。

1. **换卷**。`src/data/sites.js` 的 `sections` 定义卷，条目写 `section: 'apps'`
   就进应用卷。左栏自动多出一行「站点 12 / 应用 05」，空卷不显示；数字键 `1–9`
   永远对应当前卷的前九条，`[` `]` 翻卷。
2. **卷内超过九条**。`flex: 0 0 calc(100% / 9)` 撑住行高，`.wall__list` 滚动，
   右边缘 1px 轨 + 3px 滑块显示「看到哪一段」；方向键走到折行外自动跟滚。

加一个应用只要写一条记录，其余都是默认值：

```
{
  id: 'marginalia', code: 'MG',
  section: 'apps', kind: 'app',
  cat: 'experiment', hue: 190,
  name: 'Marginalia',
  url: 'https://apps.apple.com/app/id000000000',
  platforms: ['iOS', 'Web'], version: '0.4', state: 'BETA',
  note: '把读到的句子钉在原文的页边上。', tag: '笔记 · 页边',
}
```

- 没写 `section` 的进「站点」卷，没写 `kind` 的当网页 —— 现有九条不用改。
- 第四列自动换成 `IOS · WEB / v0.4 · BETA`（`metaTop` / `metaBottom` 负责）。
- 左栏分类按卷算，应用卷不会出现「检索」这种空项；`categories` 里加一条就能多一类。
- `?s=<id>` 深链会先切到该条所在的卷，再选中它。


## 动效

全部按「字」和「行」这一层做，没有发光、玻璃、渐变色块。

| 效果 | 位置 | 机制来源 |
| --- | --- | --- |
| 逐字入场 | 名字 + 序号/说明/域名 | Split Text 的 stagger（`press-rise`，行 58ms、字 16ms） |
| 字重压力 | 名字 | Vue Bits **TextPressure**（`font-variation-settings: 'wght'`，按指针到字符的距离 430→800） |
| 解码 | 序号、域名、「打开」里的站名 | Scramble Text（乱码池逐个锁定，32ms 一帧） |
| 磁吸 | 「打开」按钮 | Magnetic（lerp 0.18，外圈 66px） |
| 墨带铺开 | 选中行 | `::before` 从 `scaleX(0)` 到 1，340ms；色条从中间长到全高 |

- 悬停 110ms 后才切换选中，快速扫过不会一路跳。
- 指针离开时字重回到 430；rAF 收敛后自己停，不空转。
- `prefers-reduced-motion` 下：入场、发丝线、反白位移全部关掉，字重固定 520。

## 主题

- 浅：冷白纸 `#F3F3F1` + 墨 `oklch(23.5% 0.012 110)`，反白行是墨底纸字。
- 深：夜底 `oklch(17.8% 0.006 150)` + 骨白字，反白行是 `oklch(89.5%)` 浅底深字。
- 说明、域名、色条的颜色都由「反白对」（`--row-on` / `--row-on-ink`）推出来，
  两个主题不用各写一套。
- 每个站点自带 `hue`，只出现在三处：选中行的 6px 色条、序号、分类名。

## 断点

- `>1240`：完整栅格。
- `1080–1240`：说明列收到 236px，名字降到 3.2rem。
- `<980`：左栏变成顶部一条（品牌、分类横排、编号+打开并排、检索、键位），
  九行改成「序号 + 名字 / 说明 / 分类 + 域名」三行式。

## 文件

- `src/App.vue` — 左栏、状态、卷切换、键盘（`1–9` / `←→` / `[` `]` / `↵` / `/` / `Esc`）、书口刻度。
- `src/components/wall/WallRow.vue` — 一行。
- `src/components/eff/` — `PressureText` `ScrambleText` `Magnetic`。
- `src/data/sites.js` — 记录 + 卷 + 分类，加一条就多一行，其它不用改。
- 旧版组件（`Masthead` `ControlBar` `SiteIndex` `PlatePanel`）已不被引用，留着没删。
