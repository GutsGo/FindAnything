/**
 * 首帧之前把主题定下来。
 *
 * 这段原来写在 index.html 的行内 <script> 里，普通网页没问题，
 * 但 MV3 扩展页的 CSP 是 script-src 'self'，行内脚本会被直接拦掉——
 * 扩展形态下主题就永远停在 base.css 的默认值。
 * 所以挪进模块，并且必须是 newtab 入口的第一个 import。
 */

try {
  const saved = localStorage.getItem('fa.theme')
  const sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  const t = saved === 'light' || saved === 'dark' ? saved : sys
  document.documentElement.dataset.theme = t
  document.documentElement.style.background = t === 'dark' ? '#141614' : '#f6f5f2'
} catch (e) {
  /* 隐私模式下 localStorage 可能直接抛，落到 CSS 默认值即可 */
}
