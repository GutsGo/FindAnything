import { computed, reactive, ref, watch } from 'vue'
import { categories, sites } from '../../data/sites'
import { load, save, uid } from './store'
import { guessCat, hostOf } from './parseBookmarks'

/**
 * 收藏 = 一格一格的格子墙。
 *
 * 一屏恒定 3×3，第九格之后不挤、不缩、不滚动，而是**翻卷**：
 * 数字键 1–9 永远对应当前这一卷的九格，肌肉记忆不会因为收藏变多而失效。
 * 导入 200 条书签也一样——按文件夹分卷，单卷超九条自动续卷。
 */

const KEY = 'bookmarks.v1'
const CUR = 'bookmarks.cursor.v1'

/**
 * 一页几格。大屏 16（4×4），常规 9（3×3）。
 * 不写死：分页、空位、边框全靠它算，切了只要重算一次页数就行。
 */
export const perPage = ref(9)

const catCn = (id) => categories.find((c) => c.id === id)?.label ?? '收藏'

const seed = () => [
  {
    id: 'sites',
    label: '站点',
    items: sites.map((s) => ({
      id: s.id,
      name: s.name,
      url: s.url,
      host: hostOf(s.url),
      cat: catCn(s.cat),
      hue: s.hue,
    })),
  },
]

const stored = load(KEY, null)
export const bmState = reactive({
  volumes: Array.isArray(stored) && stored.length ? stored : seed(),
  cursor: load(CUR, 0),
})

watch(
  () => bmState.volumes,
  (v) => save(KEY, v),
  { deep: true },
)
watch(
  () => bmState.cursor,
  (v) => save(CUR, v),
)

/** 把每卷切成九格一页；不足九格也占一页 */
export const pages = computed(() => {
  const out = []
  for (const v of bmState.volumes) {
    const n = Math.max(1, Math.ceil(v.items.length / perPage.value))
    for (let i = 0; i < n; i++) {
      out.push({
        key: `${v.id}-${i}`,
        volId: v.id,
        label: v.label,
        part: i + 1,
        parts: n,
        items: v.items.slice(i * perPage.value, i * perPage.value + perPage.value),
      })
    }
  }
  return out
})

export const page = computed(() => {
  const list = pages.value
  if (!list.length) return { label: '空', part: 1, parts: 1, items: [], key: 'none' }
  const i = Math.min(Math.max(bmState.cursor, 0), list.length - 1)
  return list[i]
})

export const pageCount = computed(() => pages.value.length)

/** 视口跨过断点时调用。页数会变，游标不能停在已经不存在的那一页上 */
export function setPerPage(n) {
  if (perPage.value === n) return
  perPage.value = n
  const total = pages.value.length
  if (bmState.cursor > total - 1) bmState.cursor = Math.max(0, total - 1)
}

/** 弹窗里的标签候选：内置分类 + 你已经用过的 */
export const catOptions = computed(() => {
  const out = categories.map((c) => c.label)
  for (const v of bmState.volumes) {
    for (const it of v.items) if (it.cat && !out.includes(it.cat)) out.push(it.cat)
  }
  return out
})

export function go(delta) {
  const n = pageCount.value
  if (!n) return
  bmState.cursor = (bmState.cursor + delta + n) % n
}

export function goto(i) {
  if (i >= 0 && i < pageCount.value) bmState.cursor = i
}

function volumeOf(cursor) {
  const list = pages.value
  const p = list[Math.min(cursor, list.length - 1)]
  if (!p) return null
  return bmState.volumes.find((v) => v.id === p.volId) ?? null
}

/** 新条目落在当前这一卷末尾；这一卷满了也没关系，渲染时会自动续一页 */
export function addBookmark(name, url, cat) {
  const v = url.trim()
  if (!v) return null
  const href = /^https?:\/\//i.test(v) ? v : `https://${v}`
  const item = {
    id: uid(),
    name: name.trim() || hostOf(href) || href,
    url: href,
    host: hostOf(href),
    cat: cat?.trim() || guessCat(href, name),
  }
  let vol = volumeOf(bmState.cursor)
  if (!vol) {
    vol = { id: 'unsorted', label: '未分类', items: [] }
    bmState.volumes.push(vol)
  }
  vol.items.push(item)
  return item
}

export function removeBookmark(id) {
  for (const v of bmState.volumes) {
    const i = v.items.findIndex((x) => x.id === id)
    if (i >= 0) return v.items.splice(i, 1)[0]
  }
  return null
}

export function restoreBookmark(item) {
  if (!item) return
  let vol = bmState.volumes.find((v) => v.items.some((x) => x.id === item.id))
  if (!vol) vol = bmState.volumes[0]
  vol?.items.push(item)
}

/**
 * 导入：文件夹 → 卷。同 URL 不重复收录，所以反复导入同一份文件不会翻倍。
 * 返回 {added, volumes}，用来在页脚报一句实话。
 */
export function importVolumes(list) {
  const seen = new Set(bmState.volumes.flatMap((v) => v.items.map((x) => x.url)))
  let added = 0
  let vols = 0
  for (const f of list) {
    const fresh = f.items
      .filter((it) => !seen.has(it.url))
      .map((it) => {
        seen.add(it.url)
        return { id: uid(), name: it.name, url: it.url, host: hostOf(it.url), cat: guessCat(it.url, it.name) }
      })
    if (!fresh.length) continue
    let vol = bmState.volumes.find((v) => v.label === f.label)
    if (!vol) {
      vol = { id: uid(), label: f.label, items: [] }
      bmState.volumes.push(vol)
      vols++
    }
    vol.items.push(...fresh)
    added += fresh.length
  }
  bmState.cursor = 0
  return { added, volumes: vols }
}

export function resetBookmarks() {
  bmState.volumes = seed()
  bmState.cursor = 0
}
