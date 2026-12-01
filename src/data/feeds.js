/**
 * 资讯源。改这里就换源，不用碰组件。
 *
 * 注意：RSS 大多不带 CORS 头。扩展形态下由 background 代取，域名写在
 * manifest 的 host_permissions 里，跨域这件事根本不发生；纯网页形态拿不到，
 * 所以 web 模式只留一个明确标了 cors:true 的兜底源。
 */
export const FEEDS = [
  { name: '少数派', url: 'https://sspai.com/feed' },
  { name: 'V2EX', url: 'https://www.v2ex.com/index.xml' },
  { name: 'Hacker News', url: 'https://hnrss.org/frontpage' },
  { name: 'InfoQ 中文', url: 'https://www.infoq.cn/feed' },
]

/** 网页形态的兜底：HN 的 Algolia 接口默认带 CORS，一条请求拿回首页榜 */
export const WEB_FALLBACK = {
  name: 'Hacker News',
  url: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=14',
}
