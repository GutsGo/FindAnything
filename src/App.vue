<script setup>
/**
 * FindAnything — 索引字墙
 *
 * 骨架来自 design-demos/dir-3.html：左边一条窄栏，右边九行衬线大字。
 * 动效全部走「按字、按行」这一层，不加发光、玻璃、渐变色块：
 *   1. 入场      每行名字逐字上浮（PressureText 内的 press-rise）
 *   2. 压力      指针靠近时字符按距离变粗（Vue Bits TextPressure 机制）
 *   3. 解码      切换选中时序号与域名滚动成真字（Scramble 机制）
 *   4. 磁吸      「打开」按钮朝指针偏移（Magnetic 机制）
 *   5. 反白      选中行的墨底从左向右铺开，色条从中间撑起
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { categories, hostsById, sections, sites } from './data/sites'
import WallRow from './components/wall/WallRow.vue'
import Magnetic from './components/eff/Magnetic.vue'
import ScrambleText from './components/eff/ScrambleText.vue'

/* ——— 主题 ——————————————————————————————————— */
const savedTheme = document.documentElement.dataset.theme
const theme = ref(savedTheme === 'dark' ? 'dark' : 'light')

watch(theme, (t) => {
  document.documentElement.dataset.theme = t
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', t === 'dark' ? '#141614' : '#f6f5f2')
  try {
    localStorage.setItem('fa.theme', t)
  } catch (e) {}
})

/* ——— 状态 ————————————————————————————————— */
const query = ref('')
const cat = ref('all')
/* 卷：一次只开一卷，一卷九条。加数据不会把版式挤坏，只会多一卷 */
const vol = ref(sections[0].id)
const activeId = ref(null)
const tick = ref(0)
const searchEl = ref(null)
const wallEl = ref(null)
const listEl = ref(null)

const catEn = (id) => categories.find((c) => c.id === id)?.en ?? ''
const catCn = (id) => categories.find((c) => c.id === id)?.label ?? ''
const needle = computed(() => query.value.trim().toLowerCase())

function hit(s) {
  if (!needle.value) return true
  return [s.name, s.code, s.note, s.tag, catCn(s.cat), hostsById[s.id]]
    .join(' ')
    .toLowerCase()
    .includes(needle.value)
}

/* 当前卷的全部条目。编号在卷内重排，所以 01–09 永远对得上数字键 */
const pool = computed(() => sites.filter((s) => s.section === vol.value))

const rows = computed(() =>
  pool.value
    .map((s, i) => ({ ...s, no: i + 1 }))
    .filter((s) => (cat.value === 'all' || s.cat === cat.value) && hit(s)),
)

/* 空卷不出现：现在只有一卷，左栏就不会多一行「卷」 */
const volumes = computed(() =>
  sections
    .map((v) => ({ ...v, n: sites.filter((s) => s.section === v.id).length }))
    .filter((v) => v.n > 0),
)

const section = computed(() => sections.find((v) => v.id === vol.value) ?? sections[0])

/* 只列这一卷里真的有的分类，应用卷不会出现「检索」这种空项 */
const catCounts = computed(() => {
  const here = new Set(pool.value.map((s) => s.cat))
  return categories
    .filter((c) => here.has(c.id))
    .map((c) => ({
      ...c,
      n: pool.value.filter((s) => s.cat === c.id && hit(s)).length,
    }))
})

const total = computed(() => pool.value.length)

/* ——— 书口刻度：一屏放不下时，右下角那条细线告诉人还能往下 ——— */
const overflow = ref(false)
const prog = ref({ top: 0, size: 1 })

function readScroll() {
  const el = listEl.value
  if (!el) return
  const h = el.scrollHeight || 1
  overflow.value = h - el.clientHeight > 2
  prog.value = { top: el.scrollTop / h, size: el.clientHeight / h }
}

const gaugeStyle = computed(() => ({
  top: `${prog.value.top * 100}%`,
  height: `${prog.value.size * 100}%`,
}))

watch(rows, () => nextTick(readScroll))
const active = computed(() => rows.value.find((s) => s.id === activeId.value) ?? null)
const dirty = computed(() => Boolean(query.value) || cat.value !== 'all')

watch(
  rows,
  (list) => {
    if (!list.some((s) => s.id === activeId.value)) activeId.value = list[0]?.id ?? null
  },
  { immediate: true },
)

watch(activeId, (id) => {
  if (!id) return
  tick.value += 1
  const next = `${location.pathname}?s=${id}`
  if (location.pathname + location.search !== next) history.replaceState(null, '', next)
})

/* ——— 动作 ——————————————————————————————— */
function open(id = activeId.value) {
  const s = sites.find((x) => x.id === id)
  if (s) window.open(s.url, '_blank', 'noopener')
}

function step(dir) {
  const list = rows.value
  if (!list.length) return
  const at = list.findIndex((s) => s.id === activeId.value)
  const next = list[Math.min(Math.max(at + dir, 0), list.length - 1)]
  if (next) {
    activeId.value = next.id
    focusActive()
  }
}

function reset() {
  query.value = ''
  cat.value = 'all'
}

function pick(id) {
  cat.value = id
  activeId.value = null
}

function switchVol(id) {
  if (id === vol.value) return
  vol.value = id
  /* 上一个卷的分类，新卷可能没有 */
  if (cat.value !== 'all' && !pool.value.some((s) => s.cat === cat.value)) cat.value = 'all'
  listEl.value?.scrollTo({ top: 0 })
  nextTick(readScroll)
}

function cycleVol(dir) {
  const list = volumes.value
  if (list.length < 2) return
  const at = list.findIndex((v) => v.id === vol.value)
  switchVol(list[(at + dir + list.length) % list.length].id)
}

/* 第四列：网页是「分类 / 域名」，应用是「平台 / 版本·状态」 */
function metaTop(s) {
  if (s.kind === 'app' && s.platforms?.length) return s.platforms.join(' · ').toUpperCase()
  return catEn(s.cat)
}

function metaBottom(s) {
  if (s.kind === 'app') {
    return [s.version ? `v${s.version}` : '', s.state ?? ''].filter(Boolean).join(' · ')
  }
  return hostsById[s.id] ?? ''
}

function onKey(e) {
  const typing = e.target?.tagName === 'INPUT'
  if (e.key === '/' && !typing) {
    e.preventDefault()
    searchEl.value?.focus()
    return
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchEl.value?.focus()
    return
  }
  if (typing) {
    if (e.key === 'Escape') {
      e.target.value = ''
      query.value = ''
      e.target.blur()
    }
    if (e.key === 'Enter') open()
    return
  }
  if (e.key === '[' || e.key === ']') {
    e.preventDefault()
    cycleVol(e.key === ']' ? 1 : -1)
    return
  }
  if (/^[1-9]$/.test(e.key)) {
    const n = Number(e.key)
    if (n <= rows.value.length) {
      activeId.value = rows.value[n - 1].id
      focusActive()
    }
    return
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault()
    step(1)
    return
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault()
    step(-1)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    open()
  }
  if (e.key === 'Escape' && dirty.value) reset()
}

const onScroll = readScroll

let ro = null

onMounted(() => {
  window.addEventListener('keydown', onKey)
  /* ?s=id 深链：条目在哪一卷就开到哪一卷 */
  const wanted = new URLSearchParams(location.search).get('s')
  const hit = wanted ? sites.find((s) => s.id === wanted) : null
  if (hit) {
    vol.value = hit.section
    activeId.value = hit.id
  }
  ro = new ResizeObserver(readScroll)
  if (listEl.value) ro.observe(listEl.value)
  nextTick(readScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  ro?.disconnect()
})

/* 键盘移动后把焦点交给行；鼠标悬停不抢焦点 */
function focusActive() {
  nextTick(() => {
    const el = wallEl.value?.querySelector('.row.is-on')
    if (!el || !document.body.contains(el)) return
    if (el !== document.activeElement) el.focus({ preventScroll: true })
    /* 一卷超过九条时字墙会滚动，键盘走到折行外要跟上 */
    el.scrollIntoView({ block: 'nearest' })
  })
}
</script>

<template>
  <div class="page">
    <aside class="rail">
      <div class="brand">
        <span>Find</span><i>Anything</i>
      </div>

      <nav v-if="volumes.length > 1" class="vols" aria-label="卷">
        <button
          v-for="v in volumes"
          :key="v.id"
          type="button"
          :data-on="vol === v.id ? '1' : '0'"
          :aria-current="vol === v.id ? 'true' : undefined"
          @click="switchVol(v.id)"
        >
          <span>{{ v.label }}</span>
          <em>{{ String(v.n).padStart(2, '0') }}</em>
        </button>
      </nav>

      <p class="thesis">{{ section.note }}</p>

      <div class="hair"></div>

      <p class="cap">分类</p>
      <nav class="cats" aria-label="分类">
        <button
          type="button"
          :data-on="cat === 'all' ? '1' : '0'"
          @click="pick('all')"
        >
          <span>全部</span>
          <em>{{ String(total).padStart(2, '0') }}</em>
        </button>
        <button
          v-for="c in catCounts"
          :key="c.id"
          type="button"
          :data-on="cat === c.id ? '1' : '0'"
          :disabled="!c.n"
          @click="pick(c.id)"
        >
          <span>{{ c.label }}</span>
          <em>{{ String(c.n).padStart(2, '0') }}</em>
        </button>
      </nav>

      <div class="now">
          <div class="now__head">
            <span class="now__no">
              {{ active ? String(active.no).padStart(2, '0') : '--' }}
              <i>/ {{ String(total).padStart(2, '0') }}</i>
            </span>
            <span class="now__tag">{{ active ? active.tag : '—' }}</span>
          </div>
          <Magnetic :strength="0.24" :radius="66" class="magnet">
            <button class="go" type="button" :disabled="!active" @click="open()">
              <span class="go__k">
                打开
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
              <span class="go__n">
                <ScrambleText v-if="active" :text="active.name" :duration="380" />
              </span>
            </button>
          </Magnetic>
      </div>

      <div class="dock">
        <label class="search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.6-3.6" />
          </svg>
          <input
            ref="searchEl"
            :value="query"
            placeholder="检索"
            autocomplete="off"
            spellcheck="false"
            aria-label="检索"
            @input="query = $event.target.value"
          />
          <button v-if="query" type="button" class="search__x" @click="query = ''">✕</button>
        </label>

        <div class="crib">
          <span><b>1–9</b> 选择</span>
          <span><b>↵</b> 打开</span>
          <span><b>←→</b> 移动</span>
          <span><b>/</b> 检索</span>
          <span v-if="volumes.length > 1" class="crib__wide"><b>[ ]</b> 翻卷</span>
        </div>

        <button
          class="switch"
          type="button"
          :aria-pressed="theme === 'dark'"
          :aria-label="theme === 'dark' ? '切到浅色' : '切到深色'"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
        >
          <span class="switch__dot"></span>
          {{ theme === 'dark' ? 'DARK' : 'LIGHT' }}
        </button>
      </div>
    </aside>

    <main ref="wallEl" class="wall">
      <div
        ref="listEl"
        class="wall__list"
        role="listbox"
        aria-label="站点索引"
        :aria-activedescendant="activeId ? `row-${activeId}` : undefined"
        :data-empty="rows.length ? '0' : '1'"
        @scroll.passive="onScroll"
      >
        <WallRow
          v-for="(s, i) in rows"
          :id="`row-${s.id}`"
          :key="s.id"
          :site="s"
          :no="s.no"
          :index="i"
          :meta-top="metaTop(s)"
          :meta-bottom="metaBottom(s)"
          :active="s.id === activeId"
          :tick="tick"
          @activate="activeId = s.id"
          @open="open(s.id)"
        />

        <!-- 索引没占满一屏（筛选后，或这一卷本来就不足九条）时，右下角留一枚页码 -->
        <div
          class="tally"
          v-if="rows.length && (dirty || rows.length < 9)"
          aria-hidden="true"
        >
          <span class="tally__n">{{ String(rows.length).padStart(2, '0') }}</span>
          <span v-if="dirty" class="tally__d">/ {{ String(total).padStart(2, '0') }}</span>
        </div>

        <div v-if="!rows.length" class="empty">
          <p class="empty__t">没有这一条。</p>
          <p class="empty__b">
            <template v-if="query">「{{ query }}」没有落在索引里。</template>
            <template v-else>这一类暂时是空的。</template>
          </p>
          <button class="empty__btn" type="button" @click="reset">清空筛选</button>
        </div>
      </div>

      <!-- 一屏放不下时，右边缘一条书口刻度：整条是索引，深色一段是当前看到的 -->
      <div v-if="overflow" class="gauge" aria-hidden="true">
        <i :style="gaugeStyle"></i>
      </div>
    </main>
  </div>
</template>

<style scoped>
.page {
  height: 100vh;
  display: grid;
  grid-template-columns: clamp(208px, 15.4vw, 244px) minmax(0, 1fr);
  background: var(--bg);
  overflow: hidden;
}

/* ——— 左栏 */
.rail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 24px 20px 18px;
  border-right: var(--rule-w) solid var(--rule);
  position: relative;
}

.brand {
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0.19em;
  text-transform: uppercase;
  line-height: 1.4;
}

.brand span {
  display: block;
}

.brand i {
  display: block;
  font-style: normal;
  color: var(--ink-3);
}

.thesis {
  margin-top: 12px;
  font-size: 0.75rem;
  line-height: 1.75;
  color: var(--ink-3);
  max-width: 100%;
}

.hair {
  margin: 20px 0 14px;
  border-top: var(--rule-w) solid var(--rule);
}

.cap {
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-bottom: 4px;
}

.cats {
  display: flex;
  flex-direction: column;
}

.cats button {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-bottom: var(--rule-w) solid var(--rule-soft);
  font-size: 0.8125rem;
  color: var(--ink-2);
  transition: color 160ms var(--ease);
}

.cats button em {
  font-style: normal;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.cats button:hover:not(:disabled) {
  color: var(--ink);
}

.cats button[data-on='1'] {
  color: var(--ink);
  font-weight: 600;
}

.cats button[data-on='1'] em {
  color: var(--accent);
}

.cats button:disabled {
  opacity: 0.36;
  cursor: default;
}

/* ——— 卷：加内容时只多这一行，不重排版式 */
.vols {
  display: flex;
  gap: 16px;
  margin-top: 14px;
}

.vols button {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding-bottom: 5px;
  border-bottom: var(--rule-w) solid transparent;
  font-size: 0.8125rem;
  color: var(--ink-3);
  transition:
    color 160ms var(--ease),
    border-color 160ms var(--ease);
}

.vols button em {
  font-style: normal;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
}

.vols button:hover {
  color: var(--ink);
}

.vols button[data-on='1'] {
  color: var(--ink);
  font-weight: 600;
  border-bottom-color: var(--ink);
}

.vols button[data-on='1'] em {
  color: var(--accent);
}

/* ——— 当前选中 + 打开 */
.now {
  margin-top: auto;
  padding-top: 30px;
  margin-bottom: 20px;
}

.now__head {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 9px;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  line-height: 1.4;
  color: var(--ink-3);
  text-transform: uppercase;
}

.now__no {
  color: var(--ink);
  letter-spacing: 0.12em;
}

.now__no i {
  font-style: normal;
  color: var(--ink-3);
}

.now__tag {
  text-transform: none;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.magnet {
  display: block;
  width: 100%;
}

.go {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 7px;
  padding: 10px 13px 11px;
  border: var(--rule-w) solid var(--ink);
  text-align: left;
  transition:
    background-color 200ms var(--ease),
    color 200ms var(--ease),
    border-color 200ms var(--ease);
}

.go:disabled {
  border-color: var(--rule);
  color: var(--ink-3);
}

.go:not(:disabled):hover {
  background: var(--ink);
  color: var(--bg);
}

.go__k {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.72;
}

.go__k svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: square;
  transition: transform 240ms var(--ease);
}

.go:not(:disabled):hover .go__k svg {
  transform: translate(2px, -2px);
}

.go__n {
  font-family: var(--serif);
  font-size: clamp(1.05rem, 1.3vw, 1.25rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
  min-height: 1.1em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ——— 底部 */
.dock {
  padding-top: 0;
}

.foot {
  margin-top: auto;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 5px;
  border-bottom: var(--rule-w) solid var(--ink);
}

.search svg {
  width: 12px;
  height: 12px;
  flex: 0 0 auto;
  fill: none;
  stroke: var(--ink-2);
  stroke-width: 1.7;
}

.search input {
  width: 100%;
  min-width: 0;
  font-size: 0.8125rem;
  color: var(--ink);
  outline: none;
}

.search__x {
  font-size: 0.75rem;
  color: var(--ink-3);
  padding: 0 2px;
}

.crib {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 3px 14px;
  margin-top: 12px;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  color: var(--ink-3);
  text-transform: uppercase;
}

.crib b {
  font-weight: 400;
  color: var(--ink-2);
}

.crib__wide {
  grid-column: 1 / -1;
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  color: var(--ink-3);
  transition: color 160ms var(--ease);
}

.switch:hover {
  color: var(--ink);
}

.switch__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: var(--rule-w) solid currentColor;
  background: transparent;
  transition: background-color 200ms var(--ease);
}

[data-theme='dark'] .switch__dot {
  background: currentColor;
}

/* ——— 字墙 */
.wall {
  min-height: 0;
  position: relative;
}

.wall__list {
  height: 100%;
  display: flex;
  flex-direction: column;
  /* 一卷超过九条就滚动，行高不压 */
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
}

.wall__list::-webkit-scrollbar {
  display: none;
}

/* 书口刻度：整条是索引长度，深色一段是现在看到的九行 */
.gauge {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 8px;
  width: 1px;
  background: var(--rule-soft);
  pointer-events: none;
}

.gauge i {
  position: absolute;
  left: -1px;
  width: 3px;
  background: var(--ink);
  opacity: 0.42;
}

/* 筛选后空出来的下半页：一枚极淡的计数，说明索引短了，不是排版塌了 */
.tally {
  position: absolute;
  right: clamp(24px, 3vw, 48px);
  bottom: clamp(18px, 4vh, 42px);
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: var(--serif);
  line-height: 0.78;
  letter-spacing: -0.055em;
  color: color-mix(in oklab, var(--ink) 9%, transparent);
  pointer-events: none;
  user-select: none;
}

.tally__n {
  font-size: clamp(100px, 16vw, 220px);
  font-weight: 500;
}

.tally__d {
  font-size: clamp(24px, 3.4vw, 46px);
  letter-spacing: -0.03em;
  color: color-mix(in oklab, var(--ink) 14%, transparent);
}

.empty {
  margin: auto;
  padding: 0 26px;
  max-width: 34ch;
}

.empty__t {
  font-family: var(--serif);
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  letter-spacing: -0.03em;
  line-height: 1;
}

.empty__b {
  margin-top: 12px;
  font-size: 0.875rem;
  color: var(--ink-2);
}

.empty__btn {
  margin-top: 18px;
  padding: 8px 14px;
  border: var(--rule-w) solid var(--ink);
  font-size: 0.8125rem;
  transition:
    background-color 180ms var(--ease),
    color 180ms var(--ease);
}

.empty__btn:hover {
  background: var(--ink);
  color: var(--bg);
}

@media (max-height: 760px) {
  .thesis {
    display: none;
  }

  .now {
    margin-top: 16px;
  }

  .foot {
    padding-top: 14px;
  }
}

@media (max-width: 980px) {
  .page {
    height: auto;
    min-height: 100vh;
    grid-template-columns: minmax(0, 1fr);
    overflow: visible;
  }

  .rail {
    border-right: 0;
    border-bottom: var(--rule-w) solid var(--rule);
    padding: 18px 16px;
  }

  .thesis {
    display: none;
  }

  .hair {
    margin: 14px 0 12px;
  }

  .now {
    margin-top: 14px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
    align-items: center;
    gap: 12px;
  }

  .now__head {
    margin-bottom: 0;
  }

  .magnet {
    min-width: 0;
  }

  .go {
    padding: 8px 11px 9px;
    gap: 5px;
  }

  .cats {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0 18px;
  }

  .cats button {
    gap: 6px;
    border-bottom: 0;
  }

  .now {
    max-width: none;
  }

  .wall {
    position: static;
  }

  .wall__list {
    display: block;
    height: auto;
    overflow: visible;
  }

  .gauge {
    display: none;
  }
}
</style>
