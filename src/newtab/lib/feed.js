import { reactive, watch } from 'vue'
import { FEEDS, WEB_FALLBACK } from '../../data/feeds'
import { load, save } from './store'

/**
 * 资讯：一列竖排，从上往下扫。
 *
 * 两种形态取数方式不同，这一点绕不过去：
 *   扩展 — background 代取 RSS，host_permissions 给了域名就不存在跨域；
 *   网页 — RSS 基本都拦跨域，只能退到带 CORS 的接口（HN 的 Algolia）。
 * 面板页眉会写明当前是哪种，别让人以为是源挂了。
 */

const KEY = 'feed.v1'
const TTL = 15 * 60 * 1000

export const isExtension =
  typeof chrome !== 'undefined' && !!chrome.runtime && !!chrome.runtime.id

const cached = load(KEY, null)

export const feed = reactive(
  cached ?? {
    items: [],
    at: 0,
    state: 'idle', // idle | loading | ok | error
    mode: isExtension ? 'rss' : 'web',
    error: '',
  },
)

watch(
  feed,
  (v) => save(KEY, v),
  { deep: true },
)

const txt = (el, tag) => (el.getElementsByTagName(tag)[0]?.textContent || '').trim()

/** RSS 2.0 与 Atom 都要认，自己写的站和大多数 CMS 各占一半 */
function parseXml(text, source) {
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  if (doc.querySelector('parsererror')) return []
  const nodes = [...doc.querySelectorAll('item, entry')]
  const out = []
  for (const n of nodes) {
    const title = txt(n, 'title').replace(/\s+/g, ' ')
    const linkEl = n.querySelector('link')
    const url = linkEl?.getAttribute('href') || linkEl?.textContent?.trim() || txt(n, 'guid')
    if (!title || !url) continue
    const raw = txt(n, 'pubDate') || txt(n, 'published') || txt(n, 'updated') || txt(n, 'dc:date')
    const ts = raw ? Date.parse(raw) : NaN
    out.push({ title, url, source, ts: Number.isNaN(ts) ? 0 : ts })
  }
  return out
}

/** 扩展形态：交给 service worker，绕开 CORS */
function viaBackground(url) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'fa:fetch', url }, (res) => {
      const err = chrome.runtime.lastError
      if (err) return reject(new Error(err.message))
      if (!res || !res.ok) return reject(new Error(res?.error || 'fetch failed'))
      resolve(res.text)
    })
  })
}

async function one(source) {
  if (isExtension) {
    return parseXml(await viaBackground(source.url), source.name)
  }
  const r = await fetch(source.url, { cache: 'no-store' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return parseXml(await r.text(), source.name)
}

async function webFallback() {
  const r = await fetch(WEB_FALLBACK.url, { cache: 'no-store' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const j = await r.json()
  return (j.hits || [])
    .filter((h) => h.title)
    .map((h) => ({
      title: h.title,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      source: WEB_FALLBACK.name,
      ts: Date.parse(h.created_at) || 0,
    }))
}

export async function loadFeed(force = false) {
  if (!force && feed.state === 'ok' && feed.at && Date.now() - feed.at < TTL) return
  feed.state = 'loading'
  let items = []
  try {
    if (isExtension) {
      const batches = await Promise.allSettled(FEEDS.map(one))
      items = batches.flatMap((b) => (b.status === 'fulfilled' ? b.value : []))
    }
    if (!items.length) {
      items = await webFallback()
      feed.mode = 'web'
    } else {
      feed.mode = 'rss'
    }
    items.sort((a, b) => b.ts - a.ts)
    /* 合并多源时同一个链接可能出现两次 */
    const seen = new Set()
    /* 存一池子，具体显示几条交给面板按可用高度算（用户拖窗口时条数会跟着变） */
    feed.items = items.filter((i) => !seen.has(i.url) && seen.add(i.url)).slice(0, 24)
    feed.at = Date.now()
    feed.state = feed.items.length ? 'ok' : 'error'
    feed.error = feed.items.length ? '' : '所有源都空'
  } catch (e) {
    feed.state = feed.items.length ? 'ok' : 'error'
    feed.error = String(e.message || e)
  }
}
