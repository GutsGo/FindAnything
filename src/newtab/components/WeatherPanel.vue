<script setup>
/**
 * 02 天气。
 *
 * 一块读数（温度 + 符号 + 状态 + 体感）在上，一张七天温带表在下。
 * 温带不是装饰：七根竖条共用同一个纵向轴，柱底是当天最低、柱顶是最高，
 * 今天那根是朱红的。所以「哪天冷、哪天温差大」是量出来的，不是画出来的。
 *
 * 定位是手动动作，点那个 ◎ 才会请求权限。
 */
import { nextTick, ref } from 'vue'
import Panel from './Panel.vue'
import WeatherGlyph from './WeatherGlyph.vue'
import { cond, loadWeather, locate, place, setCity, wx, week } from '../lib/weather'

const editing = ref(false)
const draft = ref('')
const cityInput = ref(null)

async function openEdit() {
  draft.value = wx.city === '当前位置' ? '' : wx.city
  editing.value = true
  await nextTick()
  cityInput.value?.select()
}

async function commit() {
  const ok = await setCity(draft.value)
  if (ok) editing.value = false
}

function cancel() {
  editing.value = false
  wx.error = ''
}
</script>

<template>
  <Panel no="02" title="天气" kind="wx">
    <template #right>
      <button v-if="!editing" class="icon" title="重新定位" @click="locate">◎</button>
      <em v-if="!editing" @click="openEdit" style="cursor: text" title="点一下改城市">{{ place }}</em>
      <input
        v-else
        ref="cityInput"
        v-model="draft"
        class="hd__city"
        placeholder="城市名"
        @keydown.enter="commit"
        @keydown.esc="cancel"
        @blur="cancel"
      />
    </template>

    <div class="bd">
      <div class="wx__now">
        <span class="wx__t">{{ wx.temp ?? '—' }}<sup>°</sup></span>
        <WeatherGlyph :code="wx.code" class="wx__g" />
        <span class="wx__meta">
          <b>{{ cond }}</b>
          <em>体感 {{ wx.feels ?? '—' }}°</em>
        </span>
        <span class="wx__side">
          <span>风 <b>{{ wx.wind ?? '—' }}</b></span>
          <span>AQI <b>{{ wx.aqi ?? '—' }}</b></span>
        </span>
      </div>

      <div v-if="week.length" class="wx__week">
        <div v-for="d in week" :key="d.key" class="wx__day" :class="{ now: d.now }">
          <span class="wx__d">{{ d.label }}</span>
          <span class="wx__bar"><i :style="{ height: d.pct + '%' }" /></span>
          <b>{{ d.hi }}°</b>
          <em>{{ d.lo }}°</em>
        </div>
      </div>
      <p v-else-if="wx.state === 'error'" class="wx__err">
        天气没接上 · {{ wx.error || '检查网络' }}
        <button style="color: var(--accent)" @click="loadWeather(true)">重试</button>
      </p>
    </div>
  </Panel>
</template>
