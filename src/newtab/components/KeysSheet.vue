<script setup>
/**
 * 键位表。整页只有回车和快捷键两种操作，所以键位得有地方查。
 * 用 ? 打开，Esc 关。
 */
import { computed } from 'vue'
import { perPage } from '../lib/bookmarks'

const emit = defineEmits(['close'])

const rows = computed(() => [
  ['1 – 9', '打开当前卷第 N 个收藏（新标签）'],
  ...(perPage.value === 16 ? [['0', '打开第 10 个']] : []),
  ['[  ]', '翻卷 · 上一卷 / 下一卷'],
  ['/', '跳到搜索框'],
  ['⌘K', '同 /'],
  ['N', '记一条待办'],
  ['A', '加一条收藏（弹窗）'],
  ['T', '明暗切换'],
  ['?', '这张表'],
  ['Esc', '关掉浮层 / 离开输入框'],
])
</script>

<template>
  <div class="sheet" @click.self="emit('close')">
    <div class="sheet__box" role="dialog" aria-label="键位表">
      <header class="sheet__hd">
        <h2>键位</h2>
        <span>README · 共 {{ rows.length }} 条</span>
      </header>
      <dl>
        <template v-for="[k, v] in rows" :key="k">
          <dt>{{ k }}</dt>
          <dd>{{ v }}</dd>
        </template>
      </dl>
      <footer class="sheet__ft">
        <span>所有数据都在本地</span>
        <span>Esc 关闭</span>
      </footer>
    </div>
  </div>
</template>
