<script setup>
/**
 * 07 本周。
 *
 * 不做整月网格：那 170px 里 165px 只为回答「今天几号」。
 * 一条横排回答的是「这周还剩什么事」——数据直接来自待办的日期，
 * 没有日程就是一条干净的横线，不编假事件。
 */
import { computed } from 'vue'
import Panel from './Panel.vue'
import { todoState } from '../lib/todos'
import { WEEK_CN, isoWeek, ymd } from '../lib/time'

const days = computed(() => {
  const base = new Date()
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  const today = ymd(base)
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    const key = ymd(x)
    const list = todoState.items.filter((t) => t.due === key)
    const open = list.filter((t) => !t.done)
    return {
      key,
      label: WEEK_CN[x.getDay()],
      num: String(x.getDate()).padStart(2, '0'),
      today: key === today,
      has: list.length > 0,
      text: open[0]?.text ?? (list.length ? '已完成' : ''),
      title: list.map((t) => `${t.done ? '✓ ' : ''}${t.text}`).join('\n'),
    }
  })
})

const count = computed(() => days.value.filter((d) => d.has).length)
const week = computed(() => isoWeek(new Date()))
</script>

<template>
  <Panel no="07" title="本周" kind="week">
    <template #right>
      <em>第 {{ week }} 周 · {{ count }} 天有安排</em>
    </template>

    <div class="wk">
      <div
        v-for="d in days"
        :key="d.key"
        class="wk__day"
        :class="{ today: d.today, has: d.has }"
        :title="d.title"
      >
        <span class="wk__top">
          <span class="dw">周{{ d.label }}</span>
          <span class="n">{{ d.num }}</span>
        </span>
        <span class="ev">{{ d.text }}</span>
      </div>
    </div>
  </Panel>
</template>
