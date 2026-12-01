<script setup>
/**
 * 新标签页 —— 12 栏模数，四边刻度，七个面板各带编号。
 *
 * 三件事决定了这一页的样子：
 *   1. 一屏之内不滚动。所有面板按视口高度分行，900 和 800 都不会溢。
 *   2. 收藏大屏 4×4、常规 3×3，多出来的翻卷而不是缩小格子。
 *   3. 键盘比鼠标快：数字键开站，/ 找东西，N 记一条。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ClockPanel from './components/ClockPanel.vue'
import WeatherPanel from './components/WeatherPanel.vue'
import TodayPanel from './components/TodayPanel.vue'
import SearchPanel from './components/SearchPanel.vue'
import BookmarksPanel from './components/BookmarksPanel.vue'
import FeedPanel from './components/FeedPanel.vue'
import WeekStrip from './components/WeekStrip.vue'
import KeysSheet from './components/KeysSheet.vue'
import { loadFeed } from './lib/feed'
import { loadWeather } from './lib/weather'
import { go, page, perPage, setPerPage } from './lib/bookmarks'
import { clearToast, settings, toast, toggleTheme } from './lib/settings'
import { modalOpen } from './lib/ui'

const showKeys = ref(false)
const search = ref(null)
const today = ref(null)
const bm = ref(null)

const cols = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))

/**
 * 收藏几格看窗口：宽 1360 且高 820 以上才给 16 格。
 * 只按宽度判断的话，1366×768 那种本子会拿到 4×4，每格矮到站不下名字。
 */
function fitGrid() {
  setPerPage(window.innerWidth >= 1360 && window.innerHeight >= 820 ? 16 : 9)
}
fitGrid()

function isTyping(e) {
  const t = e.target
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
}

function onKey(e) {
  const k = e.key

  /* 弹窗开着的时候整页快捷键让位，否则在浮层外面敲 n 会往后面那层塞待办 */
  if (modalOpen.value) return

  /* 输入框里只认 Esc 和 ⌘K，别的键该打什么打什么 */
  if (isTyping(e)) {
    if (k === 'Escape') e.target.blur()
    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') {
      e.preventDefault()
      search.value?.focus()
    }
    return
  }

  if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') {
    e.preventDefault()
    search.value?.focus()
    return
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return

  switch (k) {
    case '/':
      e.preventDefault()
      search.value?.focus()
      break
    case 'n':
    case 'N':
      e.preventDefault()
      today.value?.startAdd()
      break
    case 'a':
    case 'A':
      e.preventDefault()
      bm.value?.startAdd()
      break
    case '[':
      go(-1)
      break
    case ']':
      go(1)
      break
    case 't':
    case 'T':
      toggleTheme()
      break
    case '?':
      showKeys.value = !showKeys.value
      break
    case 'Escape':
      showKeys.value = false
      break
    default:
      /* 1–9 对前九格，0 对第十格（16 格时用得上）；全部在新标签页打开 */
      if (/^[0-9]$/.test(k)) {
        const i = k === '0' ? 9 : Number(k) - 1
        const item = page.value.items[i]
        if (item) window.open(item.url, '_blank', 'noopener')
      }
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', fitGrid)
  /* #keys 可以直接把键位表钉成书签，不用先记住 ? 这个键 */
  if (location.hash === '#keys') showKeys.value = true
  loadWeather()
  loadFeed()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', fitGrid)
})

function undo() {
  toast.action?.()
  clearToast()
}
</script>

<template>
  <div class="nt">
    <div class="nt__corner" />
    <div class="nt__ruler">
      <span v-for="c in cols" :key="c">{{ c }}</span>
    </div>
    <div class="nt__ry" />

    <main class="nt__grid">
      <ClockPanel />
      <WeatherPanel />
      <SearchPanel ref="search" />
      <BookmarksPanel ref="bm" />
      <WeekStrip />
      <!-- 右侧自己一列：今日和资讯按比例分，不跟着左边那三条行线走，
           故意错开半格，整页才不像一张表格 -->
      <div class="nt__side">
        <TodayPanel ref="today" />
        <FeedPanel />
      </div>
    </main>

    <footer class="nt__bar">
      <span class="brand">FINDANYTHING</span>

      <span v-if="toast.msg" class="toast">
        {{ toast.msg }}
        <button v-if="toast.actionLabel" @click="undo">{{ toast.actionLabel }}</button>
      </span>
      <span v-else class="keys">
        <span><b>{{ perPage === 16 ? '1–0' : '1–9' }}</b> 打开</span>
        <span><b>[ ]</b> 翻卷</span>
        <span><b>/</b> 检索</span>
        <span><b>N</b> 待办</span>
        <span><b>?</b> 键位</span>
      </span>

      <span class="right">
        <button title="字体：明 / 暗（T）" @click="toggleTheme">{{ settings.theme === 'dark' ? '☾ 暗' : '☀ 明' }}</button>
        <a href="./wall.html" target="_blank" rel="noreferrer" title="打开索引字墙">字墙 ↗</a>
        <button title="键位（?）" @click="showKeys = true">?</button>
      </span>
    </footer>

    <KeysSheet v-if="showKeys" @close="showKeys = false" />
  </div>
</template>
