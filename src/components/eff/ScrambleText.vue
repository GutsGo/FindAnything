<script setup>
/**
 * ScrambleText — 解码式文本（Vue Bits / React Bits 的 Scramble Text 一路）
 *
 * 切换时字符先变成乱码，再按从左到右的顺序逐个锁定成真字。
 * 用在序号、域名这类等宽文本上：宽度不变，所以不会顶动布局。
 */
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
  /** 总时长，ms */
  duration: { type: Number, default: 420 },
  /** 乱码池 */
  pool: { type: String, default: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·' },
  /** 递增即重播（用于「这一行被选中」时解码一次） */
  trigger: { type: Number, default: 0 },
})

const out = ref(props.text)
let raf = 0
let timer = 0

function run(next) {
  cancelAnimationFrame(raf)
  clearInterval(timer)
  const target = String(next ?? props.text)
  const len = target.length
  const started = performance.now()
  let tick = 0

  timer = setInterval(() => {
    tick++
    const t = (performance.now() - started) / props.duration
    let s = ''
    for (let i = 0; i < len; i++) {
      const lockAt = (i / len) * 0.72
      if (t >= lockAt + 0.16) s += target[i]
      else if (target[i] === ' ') s += ' '
      else s += props.pool[(i * 7 + tick * 13) % props.pool.length]
    }
    out.value = s
    if (t >= 1) {
      out.value = target
      clearInterval(timer)
    }
  }, 32)
}

watch(() => props.text, (v) => run(v), { immediate: false })
watch(() => props.trigger, (v) => { if (v) run(props.text) })

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearInterval(timer)
})
</script>

<template>
  <span class="scramble" :aria-label="text">{{ out }}</span>
</template>

<style scoped>
.scramble {
  font-variant-numeric: tabular-nums;
  white-space: pre;
}
</style>
