<script setup>
/**
 * 05 收藏：一屏九格或十六格，翻卷不滚动。
 *
 * 大屏给 16 格（4×4），常规给 9 格（3×3）。第十条不缩、不挤、不滚，而是翻到第二卷——
 * 数字键永远对应当前这一卷，收藏再多也不会把肌肉记忆弄丢。
 *
 * 加一条走弹窗（`A`），因为类别标签需要一个说得清的地方；删除要过一道确认。
 */
import { computed, ref } from 'vue'
import Panel from './Panel.vue'
import BookmarkDialog from './BookmarkDialog.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import {
  addBookmark,
  bmState,
  go,
  importVolumes,
  page,
  pageCount,
  perPage,
  removeBookmark,
  restoreBookmark,
} from '../lib/bookmarks'
import { parseBookmarksHtml } from '../lib/parseBookmarks'
import { clearToast, notify } from '../lib/settings'

const dialogOpen = ref(false)
const pending = ref(null)
const fileEl = ref(null)

/* 空格子按格补满，网格才不会被内容数量带跑 */
const slots = computed(() => Math.max(0, perPage.value - page.value.items.length))

const pageLabel = computed(() => {
  const p = page.value
  const vol = p.parts > 1 ? `${p.label} ${p.part}/${p.parts}` : p.label
  return `${vol} · 卷 ${String(bmState.cursor + 1).padStart(2, '0')} / ${String(pageCount.value).padStart(2, '0')}`
})

function startAdd() {
  dialogOpen.value = true
}

function onSave({ name, url, cat }) {
  const item = addBookmark(name, url, cat)
  if (item) notify(`已收「${item.name}」`)
}

function askRemove(item) {
  pending.value = item
}

function confirmRemove() {
  const item = pending.value
  pending.value = null
  if (!item) return
  const gone = removeBookmark(item.id)
  notify(`已移除「${item.name}」`, '撤销', () => {
    restoreBookmark(gone)
    clearToast()
  })
}

/* 导入：浏览器导出的书签 HTML，按文件夹分卷 */
async function onFile(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  const text = await file.text()
  const vols = parseBookmarksHtml(text)
  if (!vols.length) {
    notify('这个文件里没解析出书签')
    return
  }
  const { added, volumes } = importVolumes(vols)
  notify(added ? `导入 ${added} 条 · 新增 ${volumes} 卷` : '这些书签已经在里面了')
}

defineExpose({ startAdd })
</script>

<template>
  <Panel no="05" title="收藏" kind="bm" :class="{ is16: perPage === 16 }">
    <template #right>
      <em>{{ pageLabel }}</em>
      <button class="icon" title="上一卷（[）" @click="go(-1)">‹</button>
      <button class="icon" title="下一卷（]）" @click="go(1)">›</button>
      <button class="icon" title="导入书签 HTML" @click="fileEl?.click()">↓</button>
      <button class="icon" title="加一条（A）" @click="startAdd">+</button>
    </template>

    <div class="bd">
      <a
        v-for="(item, i) in page.items"
        :key="item.id"
        class="bm"
        :href="item.url"
        target="_blank"
        rel="noreferrer"
        :title="item.url"
      >
        <span class="bm__bar" />
        <span class="i">{{ String(i + 1).padStart(2, '0') }}</span>
        <span class="n">{{ item.name }}</span>
        <span class="c">{{ item.host ? `${item.cat} · ${item.host}` : item.cat }}</span>
        <span class="bm__kill" role="button" tabindex="-1" title="移除" @click.prevent.stop="askRemove(item)"
          >✕</span
        >
      </a>

      <button
        v-for="s in slots"
        :key="`slot-${s}`"
        class="bm--slot"
        type="button"
        title="加一条（A）"
        @click="startAdd"
      >
        +
      </button>
    </div>

    <input ref="fileEl" type="file" accept=".html,.htm,text/html" hidden @change="onFile" />

    <BookmarkDialog :open="dialogOpen" @close="dialogOpen = false" @save="onSave" />
    <ConfirmDialog
      :open="!!pending"
      title="移除这条收藏？"
      :detail="pending ? `${pending.name} — ${pending.host || pending.url}` : ''"
      @close="pending = null"
      @confirm="confirmRemove"
    />
  </Panel>
</template>
