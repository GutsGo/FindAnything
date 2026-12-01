/**
 * MV3 service worker。只干一件事：代页面取 RSS。
 *
 * 为什么要绕这一道：RSS 大多不带 CORS 头，页面里 fetch 会被拦。
 * 而扩展在 host_permissions 里拿到域名之后，从 background 发起的请求
 * 不受同源策略约束——跨域这件事根本不发生。
 *
 * 只做白名单内的 GET：消息里给什么 URL 就取什么，所以 URL 必须在
 * manifest 的 host_permissions 里，否则 chrome 自己会拒掉，不用我们再判一遍。
 */

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== 'fa:fetch' || typeof msg.url !== 'string') return

  fetch(msg.url, {
    cache: 'no-store',
    credentials: 'omit',
    headers: { accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' },
  })
    .then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      sendResponse({ ok: true, text: await r.text() })
    })
    .catch((e) => sendResponse({ ok: false, error: String(e.message || e) }))

  /* 声明异步回包，否则 sendResponse 会被当成已经关了 */
  return true
})
