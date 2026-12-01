<script setup>
/**
 * PressureText — 适配自 Vue Bits 的 TextPressure（vue-bits.dev/r/TextPressure.json）
 *
 * 原组件把一整条标题按字符均分到容器宽度，再按光标到每个字符的距离
 * 改 font-variation-settings。这里只留「按距离压字重」这一条机制，
 * 去掉自动排版、涟漪、idle 波形——字墙九行各自独立，字宽交给 CSS。
 *
 * 留白比原来多的地方：
 * · 只在指针真正靠近这一行时才启动 rAF（原来一直跑）
 * · 字符中心点缓存，resize 才重算，不在每帧读 layout
 * · 权重用 ease 逼近目标，指针停下后自然收敛并停帧
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
  /** 未受压时的字重（Newsreader 轴 200–800） */
  min: { type: Number, default: 440 },
  /** 正中时的字重 */
  max: { type: Number, default: 800 },
  /** 影响半径，px */
  radius: { type: Number, default: 320 },
  /** 逼近系数，越大越跟手 */
  ease: { type: Number, default: 0.22 },
  active: { type: Boolean, default: true },
  /** 入场：整行基准延迟，ms（不传则不做入场） */
  reveal: { type: Number, default: -1 },
  /** 字与字之间的延迟差 */
  charStagger: { type: Number, default: 16 },
})

const root = ref(null)
const chars = computed(() => Array.from(props.text))
const spans = []
const centers = []
const weights = []
let pointer = { x: -9999, y: -9999 }
let raf = 0
let running = false

const setSpan = (el, i) => {
  spans[i] = el
}

function measure() {
  centers.length = 0
  for (let i = 0; i < spans.length; i++) {
    const el = spans[i]
    if (!el) {
      centers[i] = null
      continue
    }
    const b = el.getBoundingClientRect()
    centers[i] = [b.left + b.width / 2, b.top + b.height / 2]
  }
}

const smoothstep = (t) => t * t * (3 - 2 * t)

const reduced = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

function frame() {
  let settled = true
  for (let i = 0; i < spans.length; i++) {
    const el = spans[i]
    if (!el) continue
    const p = centers[i]
    let goal = props.min
    if (p) {
      const d = Math.hypot(p[0] - pointer.x, p[1] - pointer.y)
      if (d < props.radius) {
        goal = props.min + (props.max - props.min) * smoothstep(1 - d / props.radius)
      }
    }
    const now = weights[i] == null ? goal : weights[i]
    const next = now + (goal - now) * props.ease
    if (Math.abs(goal - next) > 0.4) settled = false
    const v = settled && Math.abs(goal - next) <= 0.4 ? goal : next
    weights[i] = v
    el.style.fontVariationSettings = `'wght' ${v.toFixed(0)}`
  }
  if (settled) {
    running = false
    raf = 0
    return
  }
  raf = requestAnimationFrame(frame)
}

function start() {
  if (running) return
  running = true
  raf = requestAnimationFrame(frame)
}

function onMove(e) {
  if (reduced()) return
  pointer = { x: e.clientX, y: e.clientY }
  if (!props.active) return
  start()
}

function onLeave() {
  if (reduced()) return
  pointer = { x: -9999, y: -9999 }
  start()
}

let ro = null

let settleTimer = 0

onMounted(() => {
  measure()
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerleave', onLeave)
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', measure, { passive: true })
  ro = new ResizeObserver(measure)
  if (root.value) ro.observe(root.value)

  /* 字体与入场动画都会改字形位置：两处都重测一次 */
  document.fonts?.ready.then(measure)
  settleTimer = setTimeout(measure, 1400)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerleave', onLeave)
  window.removeEventListener('resize', measure)
  window.removeEventListener('scroll', measure)
  ro?.disconnect()
  clearTimeout(settleTimer)
  if (raf) cancelAnimationFrame(raf)
})

watch(
  () => props.text,
  () => {
    weights.length = 0
    requestAnimationFrame(measure)
  },
)
</script>

<template>
  <span ref="root" class="pressure">
    <span
      v-for="(c, i) in chars"
      :key="`${i}-${c}`"
      :ref="(el) => setSpan(el, i)"
      class="pressure__c"
      :class="{ 'is-revealing': reveal >= 0 }"
      :style="reveal >= 0 ? { '--d': `${reveal + i * charStagger}ms` } : null"
      >{{ c === ' ' ? '\u00a0' : c }}</span
    >
  </span>
</template>

<style scoped>
.pressure {
  display: block;
  white-space: nowrap;
}

.pressure__c {
  display: inline-block;
  font-variation-settings: 'wght' 440;
  will-change: font-variation-settings;
  transition: color 180ms var(--ease);
}

.pressure__c.is-revealing {
  animation: press-rise 900ms var(--ease) both;
  animation-delay: var(--d);
}

@keyframes press-rise {
  from {
    opacity: 0;
    transform: translateY(0.28em);
    filter: blur(7px);
  }
  to {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pressure__c {
    will-change: auto;
    font-variation-settings: 'wght' 520;
  }

  .pressure__c.is-revealing {
    animation: none;
  }
}
</style>
