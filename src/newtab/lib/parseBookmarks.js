/**
 * 解析浏览器导出的书签 HTML（Netscape Bookmark File）。
 *
 * 结构长这样，DL 里套 DT，DT 里要么是 H3（文件夹）+ 兄弟 DL，要么是 A：
 *   <DL><p>
 *     <DT><H3>技术</H3>
 *     <DL><p>
 *       <DT><A HREF="https://…">V2EX</A>
 *       <DT><H3>子文件夹</H3><DL>…</DL>
 *     </DL>
 *
 * 这里只认 DL / DT / H3 / A 四个标签，别的（ICON、LAST_VISIT、ADD_DATE）一律不看。
 * 文件夹变成「卷」，没有文件夹的条目归到「未分类」。
 *
 * 坑：DT 不是一个能装 DL 的容器，HTML 解析器遇到 <DL> 会先把 DT 闭合，
 * 所以子文件夹是 DT 的**兄弟**而不是子节点。必须按下标往后看一个，不能 querySelector。
 */

const BAD = /^(javascript|chrome|chrome-extension|about|place|data|file):/i

export function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** 导入时给条目配一个分类标签，只用于卡片右下角那行小字 */
const GUESS = [
  [/(github|gitlab|gitee|stackoverflow|npmjs|developer|mdn)/i, '开发'],
  [/(figma|dribbble|behance|notion|语雀|confluence)/i, '设计'],
  [/(youtube|bilibili|netflix|spotify|vimeo)/i, '影音'],
  [/(zhihu|v2ex|weibo|reddit|hackernews|twitter|x\.com|telegram)/i, '社区'],
  [/(news|36kr|sspai|infoq|theverge|nytimes)/i, '资讯'],
  [/(docs|wiki|blog|read|book)/i, '阅读'],
]

export function guessCat(url, name = '') {
  const hay = `${url} ${name}`
  for (const [re, label] of GUESS) if (re.test(hay)) return label
  return '收藏'
}

export function parseBookmarksHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const root = doc.querySelector('dl')
  const out = []
  if (!root) return out

  const seen = new Set()

  const bucket = (folder) => {
    let b = out.find((f) => f.label === folder)
    if (!b) {
      b = { label: folder, items: [] }
      out.push(b)
    }
    return b
  }

  function push(folder, a) {
    const url = (a.getAttribute('href') || '').trim()
    if (!url || BAD.test(url) || seen.has(url)) return
    seen.add(url)
    const name = (a.textContent || '').trim() || hostOf(url)
    if (!name) return
    bucket(folder).items.push({ name, url })
  }

  function walk(dl, folder) {
    const kids = [...dl.children]
    for (let i = 0; i < kids.length; i++) {
      const node = kids[i]
      if (node.tagName !== 'DT') continue
      const h3 = node.querySelector(':scope > h3')
      const a = node.querySelector(':scope > a')

      /* 子 DL 有两种落法，取决于解析器认不认 DT 的隐式闭合：
         浏览器按 HTML 规则解析时 <DL> 不会闭合 <DT>，子文件夹是 DT 的子节点；
         有些导出器写得更规整，子 DL 会变成紧随其后的兄弟。两种都得认。 */
      const inner = node.querySelector(':scope > dl')
      const next = kids[i + 1]
      const sib = !inner && next && next.tagName === 'DL' ? next : null
      const sub = inner || sib

      if (h3) {
        const label = h3.textContent.trim() || '未分类'
        if (sub) {
          walk(sub, label)
          if (sib) i++
        } else {
          bucket(label)
        }
      } else if (a) {
        push(folder, a)
        if (sub) {
          walk(sub, a.textContent.trim() || folder)
          if (sib) i++
        }
      }
    }
  }

  walk(root, '未分类')
  return out.filter((f) => f.items.length)
}
