<script setup>
/**
 * 字墙上的一行。
 *
 * 一行的信息顺序和 dir-3 原型一致：序号 → 名字 → 说明 → 分类与域名。
 * 三处动效都在这一层收口：
 *   · 名字的字重压力（PressureText）
 *   · 域名在选中时解码（ScrambleText）
 *   · 反白行内的极淡跟手光斑（只有 hover 时可见，4% 强度）
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import PressureText from '../eff/PressureText.vue'
import ScrambleText from '../eff/ScrambleText.vue'

const props = defineProps({
  site: { type: Object, required: true },
  /* 第四列：网页是「分类 / 域名」，应用是「平台 / 版本·状态」，由 App 组装 */
  metaTop: { type: String, default: '' },
  metaBottom: { type: String, default: '' },
  no: { type: Number, required: true },
  index: { type: Number, required: true },
  active: { type: Boolean, default: false },
  dim: { type: Boolean, default: false },
  tick: { type: Number, default: 0 },
})

const emit = defineEmits(['activate', 'open'])

/* 悬停即预览：延迟一点，快速扫过时不会一路跳过去 */
let hoverTimer = 0
function enter() {
  clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => emit('activate'), 110)
}
function leave() {
  clearTimeout(hoverTimer)
}
onBeforeUnmount(() => clearTimeout(hoverTimer))

const mx = ref('50%')
const my = ref('50%')

function spot(e) {
  const r = e.currentTarget.getBoundingClientRect()
  mx.value = `${((e.clientX - r.left) / r.width) * 100}%`
  my.value = `${((e.clientY - r.top) / r.height) * 100}%`
}

const glow = computed(() => ({ '--mx': mx.value, '--my': my.value }))

function press() {
  emit('activate')
  emit('open')
}
</script>

<template>
  <div
    class="row"
    role="option"
    :aria-selected="active"
    :tabindex="active ? 0 : -1"
    :aria-label="`${no}. ${site.name} — ${site.note}`"
    :class="{ 'is-on': active, 'is-dim': dim }"
    :style="{ '--hue': site.hue, '--rdelay': `${index * 60}ms` }"
    @pointermove="spot"
    @pointerenter="enter"
    @pointerleave="leave"
    @click="press"
    @keydown.enter.prevent="emit('open')"
    @keydown.space.prevent="emit('open')"
    @focus="emit('activate')"
  >
    <span class="row__glow" :style="glow" aria-hidden="true" />
    <span class="row__edge" aria-hidden="true" />

    <span class="row__no">
      <ScrambleText :text="String(no).padStart(2, '0')" :duration="300" />
    </span>

    <h2 class="row__nm">
      <PressureText
        :text="site.name"
        :reveal="index * 58 + 90"
        :min="430"
        :max="800"
        :radius="300"
        :active="!dim"
      />
    </h2>

    <p class="row__note">{{ site.note }}</p>

    <div class="row__meta">
      <b>{{ metaTop }}</b>
      <span class="row__host">
        <ScrambleText :text="metaBottom" :trigger="active ? tick : 0" :duration="460" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.row {
  position: relative;
  /* 行高恒定 = 字墙高度的九分之一。一卷不超过九条，超过就往下滚，行不压扁 */
  flex: 0 0 calc(100% / 9);
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) 300px 186px;
  align-items: center;
  gap: 24px;
  padding: 0 26px 0 22px;
  border-bottom: var(--rule-w) solid var(--rule-mid);
  cursor: pointer;
  isolation: isolate;
  /* 反白行 / 色条 / 次级文字的配色都在这一处收口，--hue 由行自己带着 */
  --row-on: var(--ink);
  --row-on-ink: var(--bg);
  --row-accent: oklch(0.68 0.17 var(--hue));
  --row-note: color-mix(in oklab, var(--row-on-ink) 82%, var(--row-on));
  --row-host: color-mix(in oklab, var(--row-on-ink) 62%, var(--row-on));
  transition:
    color 220ms var(--ease),
    opacity 260ms var(--ease);
}

[data-theme='dark'] .row {
  --row-on: oklch(0.895 0.008 92);
  --row-on-ink: oklch(0.2 0.008 150);
  --row-accent: oklch(0.46 0.145 var(--hue));
}

.row:last-child {
  border-bottom: 0;
}

/* 九条分隔线依次划出 */
.row::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: var(--rule-w);
  background: var(--rule-mid);
  transform: scaleX(0);
  transform-origin: left;
  animation: row-rule 1100ms var(--ease) forwards;
  animation-delay: var(--rdelay);
}

.row:last-child::after {
  display: none;
}

@keyframes row-rule {
  to {
    transform: scaleX(1);
  }
}

/* 反白底：从左向右铺开，不是直接换背景色 */
.row::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--row-on);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 340ms var(--ease);
}

.row.is-on::before {
  transform: scaleX(1);
}

.row.is-on {
  color: var(--row-on-ink);
}

.row.is-dim {
  opacity: 0.3;
  pointer-events: none;
}

/* 名字之外的部件跟着行一起入场，避免「字在动、说明已经在那」的割裂 */
.row__no,
.row__note,
.row__meta {
  animation: row-fade 620ms var(--ease) both;
  animation-delay: calc(var(--rdelay) + 150ms);
}

@keyframes row-fade {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.row:focus-visible {
  outline: none;
}

.row:focus-visible .row__nm {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

/* ——— 序号 */
.row__no {
  justify-self: end;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: var(--ink-3);
  align-self: center;
  transition: color 200ms var(--ease);
}

.row.is-on .row__no {
  color: var(--row-accent);
}

/* ——— 名字 */
.row__nm {
  min-width: 0;
  overflow: hidden;
  font-family: var(--serif);
  font-size: clamp(1.85rem, 4.5vw, 4.15rem);
  font-weight: 500;
  letter-spacing: -0.026em;
  line-height: 0.92;
  transform: translateX(0);
  transition: transform 420ms var(--ease);
}

.row.is-on .row__nm {
  transform: translateX(7px);
}

/* ——— 说明 */
.row__note {
  font-size: 0.875rem;
  line-height: 1.65;
  color: color-mix(in oklab, var(--ink) 82%, var(--bg));
  transition: color 200ms var(--ease);
}

.row.is-on .row__note {
  color: var(--row-note);
}

/* ——— 分类与域名 */
.row__meta {
  text-align: right;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1.75;
}

.row__meta b {
  display: block;
  font-weight: 400;
  color: var(--ink-2);
  transition: color 200ms var(--ease);
}

.row.is-on .row__meta b {
  color: var(--row-accent);
}

.row__host {
  display: block;
  font-family: var(--font);
  font-size: 0.75rem;
  letter-spacing: 0.01em;
  text-transform: none;
  color: var(--ink-3);
  transition: color 200ms var(--ease);
}

.row.is-on .row__host {
  color: var(--row-host);
}

/* ——— 选中时的色条 */
.row__edge {
  position: absolute;
  left: 0;
  top: 50%;
  width: 6px;
  height: 0;
  background: var(--row-accent);
  transform: translateY(-50%);
  transition:
    height 380ms var(--ease),
    top 380ms var(--ease),
    transform 380ms var(--ease);
}

.row.is-on .row__edge {
  top: 0;
  height: 100%;
  transform: translateY(0);
}

/* ——— 跟手光斑（极淡，只在 hover 时可见） */
.row__glow {
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: 0;
  background: radial-gradient(
    240px circle at var(--mx) var(--my),
    color-mix(in oklab, var(--ink) 7%, transparent),
    transparent 70%
  );
  transition: opacity 260ms var(--ease);
}

.row:not(.is-on):hover .row__glow {
  opacity: 1;
}

@media (max-width: 1240px) {
  .row {
    grid-template-columns: 42px minmax(0, 1fr) 236px 156px;
    gap: 18px;
    padding: 0 20px 0 18px;
  }

  .row__nm {
    font-size: clamp(1.7rem, 4.1vw, 3.2rem);
  }
}

@media (max-width: 980px) {
  .row {
    flex: 0 0 auto;
    min-height: 0;
    padding-left: 16px;
    grid-template-columns: 34px minmax(0, 1fr);
    grid-template-rows: auto auto auto;
    align-items: start;
    gap: 6px 14px;
    padding: 16px 16px 16px 14px;
  }

  .row__nm {
    font-size: clamp(1.8rem, 7.4vw, 2.5rem);
    overflow: visible;
  }

  .row.is-on .row__nm {
    transform: none;
  }

  .row__note {
    grid-column: 2;
    font-size: 0.8125rem;
  }

  .row__meta {
    grid-column: 2;
    text-align: left;
    display: flex;
    gap: 12px;
    align-items: baseline;
  }

  .row__meta b {
    display: inline;
  }

  .row__no {
    padding-top: 0.45rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .row__no,
  .row__note,
  .row__meta {
    animation: none;
  }

  .row::after {
    animation: none;
    transform: none;
  }

  .row::before,
  .row__edge {
    transition: none;
  }
}
</style>
