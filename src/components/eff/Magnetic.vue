<script setup>
/**
 * Magnetic — 磁吸容器（Vue Bits / React Bits 的 Magnetic 机制）
 *
 * 指针进入外圈时，元素朝指针方向偏移；离开后弹回。
 * 用 lerp 逼近而不是直接赋值，所以移出时会有一点惯性，不像贴纸。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  /** 最大位移比例 */
  strength: { type: Number, default: 0.32 },
  /** 外圈额外吸附半径，px */
  radius: { type: Number, default: 90 },
})

const root = ref(null)
let tx = 0
let ty = 0
let cx = 0
let cy = 0
let raf = 0

function frame() {
  cx += (tx - cx) * 0.18
  cy += (ty - cy) * 0.18
  if (root.value) root.value.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
  if (Math.abs(tx - cx) > 0.06 || Math.abs(ty - cy) > 0.06) {
    raf = requestAnimationFrame(frame)
  } else {
    cx = tx
    cy = ty
    if (root.value) root.value.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
    raf = 0
  }
}

function start() {
  if (!raf) raf = requestAnimationFrame(frame)
}

function onMove(e) {
  const el = root.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const ox = r.left + r.width / 2
  const oy = r.top + r.height / 2
  const dx = e.clientX - ox
  const dy = e.clientY - oy
  const reach = Math.max(r.width, r.height) / 2 + props.radius
  const d = Math.hypot(dx, dy)
  if (d > reach) {
    tx = 0
    ty = 0
  } else {
    const k = 1 - d / reach
    tx = dx * props.strength * k
    ty = dy * props.strength * k
  }
  start()
}

onMounted(() => window.addEventListener('pointermove', onMove, { passive: true }))
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <span ref="root" class="magnetic">
    <slot />
  </span>
</template>

<style scoped>
.magnetic {
  display: inline-flex;
  will-change: transform;
}
</style>
