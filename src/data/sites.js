/**
 * 整个站只有数据。往 records 里加一条，索引里就多一行，其它地方不用改。
 *
 * section — 'sites' 站点 / 'apps' 应用。左栏的「卷」按它分组。
 *           一卷最多九条：字墙是一屏九行，再多就不是这个版式了。
 * kind    — 'web' 网页 / 'app' 自己写的应用。只决定第四列显示什么：
 *           web 显示分类 + 域名，app 显示平台 + 版本状态。
 *
 * hue  — 该条目的色相，OKLCH 角度（0–360）。
 *        30 暖陶土 / 152 瓶绿 / 262 石板紫 / 340 茜草红。
 * cat  — 分类 id，见 categories。
 * url  — 打开（应用就是安装或打开）的地址。
 *
 * 应用条目多三个字段：
 *   platforms — ['iOS', 'Web', 'mac']，第四列第一行
 *   version   — '0.4'
 *   state     — 'LIVE' | 'BETA' | 'WIP'，接在版本后面
 */
export const categories = [
  { id: 'read', label: '阅读', en: 'READING' },
  { id: 'search', label: '检索', en: 'SEARCH' },
  { id: 'knowledge', label: '知识', en: 'KNOWLEDGE' },
  { id: 'tool', label: '工具', en: 'TOOLS' },
  /* 应用用得上、站点用不上的分类，加在这里就行，左栏只显示当前卷有的 */
  { id: 'experiment', label: '试验', en: 'EXPERIMENTS' },
]

/** 一卷 = 一屏。左栏「卷」的顺序就是这里的顺序，空卷不会显示。 */
export const sections = [
  {
    id: 'sites',
    label: '站点',
    en: 'SITES',
    note: '九处自己动手做的地方。读的、搜的、记的、练的。',
  },
  {
    id: 'apps',
    label: '应用',
    en: 'APPS',
    note: '自己写的小应用。装过的、还在改的。',
  },
]

const records = [
  {
    id: 'lilt',
    code: 'LT',
    name: 'Lilt',
    cat: 'read',
    hue: 262,
    url: 'https://lilt.walls.workers.dev/',
    note: '英文原版阅读笔记。随手记下生词、好句和句式，一键查词，读完不会只剩划过的痕迹。',
    tag: '阅读 · 查词 · 复习',
  },
  {
    id: 'pansou',
    code: 'PS',
    name: 'PanSou',
    cat: 'search',
    hue: 26,
    url: 'https://pansou.timdiv.cn/',
    note: '影视与网盘的聚合检索。七十多个源并发嗅探，失效链路当场标红。',
    tag: '聚合 · 网盘 · 去重',
  },
  {
    id: 'geolab',
    code: 'GL',
    name: 'GeoLab',
    cat: 'tool',
    hue: 152,
    url: 'https://geolab.walls.workers.dev/',
    note: '地理可视化的试验场。坐标、图层、地形，把地图拆开看的地方。',
    tag: '地图 · 图层 · 试验',
  },
  {
    id: 'growthos',
    code: 'GO',
    name: 'GrowthOS',
    cat: 'knowledge',
    hue: 96,
    url: 'https://go.capyfit.lol/',
    note: '把今天该做什么、复习哪张卡、把学到的讲一遍、一周交个小项目，串成每天跑得完的一条链路。',
    tag: '学习 · 复习 · 复盘',
  },
  {
    id: 'knowledge-play',
    code: 'KP',
    name: 'Knowledge Play',
    cat: 'knowledge',
    hue: 246,
    url: 'https://knowledge-play.pages.dev/',
    note: '前端底层原理的整理：V8 回收、React 渲染、浏览器渲染管线，一条一条拆开。',
    tag: '前端 · 原理 · 图谱',
  },
  {
    id: 'codebook',
    code: 'CB',
    name: 'Codebook',
    cat: 'knowledge',
    hue: 200,
    url: 'https://codebook8.pages.dev/',
    note: '代码与面试要点的速查台。翻到，就会。',
    tag: '速查 · 面试 · 代码',
  },
  {
    id: 'factopia',
    code: 'FP',
    name: 'Factopia',
    cat: 'knowledge',
    hue: 340,
    url: 'https://factopia.pages.dev/',
    note: '五个领域的趣味问答。关卡一层层解锁，答错的自己进错题本。',
    tag: '百科 · 问答 · 关卡',
  },
  {
    id: 'pixseek',
    code: 'PX',
    name: 'PixSeek',
    cat: 'search',
    hue: 300,
    url: 'https://pixseek.icu/',
    note: '找图用的入口。想到一个画面，先把图找出来。',
    tag: '图片 · 素材 · 检索',
  },
  {
    id: 'tobe',
    code: 'TB',
    name: 'ToBE',
    cat: 'tool',
    hue: 44,
    url: 'https://tobe.brace.fun/',
    note: '心理学驱动的专注计时。把注意力切成一段一段，切完再休息。',
    tag: '专注 · 计时 · 节律',
  },

  /* ——— 应用卷：下面这样写。kind / platforms / version / state 是应用的四个字段 ———
  {
    id: 'marginalia',
    code: 'MG',
    section: 'apps',
    kind: 'app',
    cat: 'experiment',
    hue: 190,
    name: 'Marginalia',
    url: 'https://apps.apple.com/app/id000000000',
    platforms: ['iOS', 'Web'],
    version: '0.4',
    state: 'BETA',
    note: '把读到的句子钉在原文的页边上，回头只看钉过的那些。',
    tag: '笔记 · 页边 · 同步',
  },
  */
]

/* 没写 section 的一律进「站点」卷；没写 kind 的一律当网页 */
export const sites = records.map((s) => ({ section: 'sites', kind: 'web', ...s }))

export const assetUrl = (p) => `${import.meta.env.BASE_URL}${p}`

const http = (u) => typeof u === 'string' && /^https?:\/\//.test(u)

/* 应用可能不是网页（App Store、TestFlight、本地 deep link），没有域名就不登记 */
export const hostsById = Object.fromEntries(
  sites
    .filter((s) => http(s.url))
    .map((s) => [s.id, new URL(s.url).host.replace(/^www\./, '')]),
)
