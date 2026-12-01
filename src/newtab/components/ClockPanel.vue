<script setup>
/**
 * 01 时钟。
 * 秒是朱红色的那个小数字——它是整页唯一在动的东西，
 * 动的地方只有一处，才看得出这一页是活的。
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import Panel from './Panel.vue'
import { openTodos } from '../lib/todos'
import { WEEK_CN, isoWeek, pad2 } from '../lib/time'

const now = ref(new Date())
const t = setInterval(() => (now.value = new Date()), 1000)
onBeforeUnmount(() => clearInterval(t))

const hh = computed(() => pad2(now.value.getHours()))
const mm = computed(() => pad2(now.value.getMinutes()))
const ss = computed(() => pad2(now.value.getSeconds()))

const dateLine = computed(() => {
  const d = now.value
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`
})
const weekLine = computed(() => `星期${WEEK_CN[now.value.getDay()]} · 第 ${isoWeek(now.value)} 周`)

const tz = computed(() => {
  const off = -now.value.getTimezoneOffset() / 60
  return `LOCAL · GMT${off >= 0 ? '+' : ''}${off}`
})

/* 下一件事：从没做完的待办里挑最近的一条，没有就不写 */
const next = computed(() => {
  const t0 = openTodos.value[0]
  if (!t0) return null
  return t0.text
})
</script>

<template>
  <Panel no="01" title="时钟" kind="clock">
    <template #right>
      <em>{{ tz }}</em>
    </template>
    <div class="bd">
      <div class="t">
        <span>{{ hh }}</span><span class="c">:</span><span>{{ mm }}</span>
        <span class="s">{{ ss }}</span>
      </div>
      <div class="tm">
        <span><b>{{ dateLine }}</b> {{ weekLine }}</span>
        <span v-if="next"><span class="dot">●</span> {{ next }}</span>
      </div>
    </div>
  </Panel>
</template>
