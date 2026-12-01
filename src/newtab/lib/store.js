/**
 * 新标签页的状态全部落在 localStorage 里。
 *
 * 为什么不用 chrome.storage：它是异步的。新标签页最要紧的是「按下去就在」，
 * 等一个 await 回来再画，会先闪一下空壳。localStorage 是同步的，首帧就是终态。
 * 代价是清缓存会丢，所以导出的接口单独留着（见 settings 面板）。
 */

const ns = (k) => `fa.${k}`

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(ns(key))
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(ns(key), JSON.stringify(value))
  } catch {
    /* 配额满了就静默放弃，页面不能因为存不下就崩 */
  }
}

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
