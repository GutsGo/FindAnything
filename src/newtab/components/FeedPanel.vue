<script setup>
/**
 * 06 资讯。
 * 一列竖排，从上往下扫——三列横排那是条形码，不是列表。
 *
 * 条数不写死：量到列表实际高度，除以一行的舒适高度，能装几条渲染几条。
 * 写死 6 条时，1440 下每条被撑到 78px、内容只有 44px，中间全是空气；
 * 1280 下又刚好挤满。同一个数字不可能同时喂饱两种窗口。
 *
 * 页眉写清楚这批东西是哪来的：扩展形态直取 RSS，网页形态只能走兜底源。
 * 不写清楚，人就会以为是自己订的源挂了。
 */
import { computed } from 'vue'
import Panel from './Panel.vue'
import { feed, isExtension, loadFeed } from '../lib/feed'
import { relTime } from '../lib/time'

/**
 * 条目按内容高度排，不再拉到等分高度。
 * 原来六条平分整块高度、每条 66px，而一行标题只占 44px，中间全是空气。
 * 现在铺到装不下为止，超出部分在面板底部渐隐，滚动能看完。
 */
const shown = computed(() => feed.items.slice(0, 14))

/* 只有一个源时（网页形态走 HN），每行重复一遍 HACKER NEWS 是纯噪音 */
const multiSource = computed(() => new Set(feed.items.map((i) => i.source)).size > 1)

const stamp = computed(() => {
  if (feed.state === 'loading' && !feed.items.length) return '抓取中'
  if (!feed.at) return feed.state === 'error' ? '没接上' : '待抓取'
  const d = new Date(feed.at)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} 抓取`
})

const modeNote = computed(() => (feed.mode === 'rss' ? 'RSS' : isExtension ? 'RSS' : '网页模式 · 兜底源'))
</script>

<template>
  <Panel no="06" title="资讯" kind="feed">
    <template #right>
      <em>{{ stamp }}</em>
      <button class="icon" title="重新抓取" @click="loadFeed(true)">↻</button>
    </template>

    <ul v-if="feed.items.length" class="fd">
      <li v-for="it in shown" :key="it.url">
        <a :href="it.url" target="_blank" rel="noreferrer" style="display: contents" :title="it.title">
          <div class="fx"><i>{{ relTime(it.ts) }}</i> <template v-if="multiSource">{{ it.source }}</template></div>
          <p class="ft">{{ it.title }}</p>
        </a>
      </li>
    </ul>

    <div v-else class="fstate">
      <template v-if="feed.state === 'loading'">正在抓取…</template>
      <template v-else-if="feed.state === 'error'">
        没抓到。{{ feed.error }}<br />
        <button style="color: var(--accent)" @click="loadFeed(true)">重试</button>
      </template>
      <template v-else> 还没有抓到东西。点右上角刷新。 </template>
    </div>

    <footer class="fd-foot">
      <em>{{ modeNote }}</em>
    </footer>
  </Panel>
</template>
