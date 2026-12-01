<script setup>
/**
 * 04 搜索。
 * 一条输入做两件事：看着像地址就直接去，否则交给当前引擎。
 * Tab 换引擎，不弹下拉、不占第二行。
 */
import { computed, ref } from 'vue'
import Panel from './Panel.vue'
import { ENGINES, cycleEngine, engine } from '../lib/settings'

/* ENGINES 只用来在页脚提示里数个数 */

const q = ref('')
const el = ref(null)

const isUrl = computed(() => {
  const v = q.value.trim()
  if (!v || /\s/.test(v)) return false
  return /^https?:\/\//i.test(v) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) || v.startsWith('localhost')
})

/** 看着像地址，但用户可能真想搜这几个词；带协议头的才无条件当地址 */
function go() {
  const v = q.value.trim()
  if (!v) return
  /* 新标签页打开：这一页是起点，不该被用完就丢 */
  const url = isUrl.value ? (/^https?:\/\//i.test(v) ? v : `https://${v}`) : engine().url + encodeURIComponent(v)
  window.open(url, '_blank', 'noopener')
  q.value = ''
}

function onTab(e) {
  e.preventDefault()
  cycleEngine(e.shiftKey ? -1 : 1)
}

function focus() {
  el.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <Panel no="04" title="搜索" kind="search">
    <div class="bd">
      <span class="kbd">⌘ K</span>
      <input
        ref="el"
        v-model="q"
        placeholder="搜点什么，或者直接敲地址"
        spellcheck="false"
        autocomplete="off"
        @keydown.enter="go"
        @keydown.tab="onTab"
      />
      <span v-if="isUrl" class="hint">↵ 直接打开</span>
      <button class="tag" :title="`Tab 切换引擎（共 ${ENGINES.length} 个）`" @click="cycleEngine()">
        引擎 <b>{{ engine().label }}</b>
      </button>
      <span class="tag">TAB 切</span>
    </div>
  </Panel>
</template>
