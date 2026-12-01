<script setup>
/**
 * 天气符号。
 *
 * 全部是 1.4px 的线，没有填充、没有渐变——它得和面板里那些发丝线说同一种话。
 * 24 的格子里，云压在 y 6.5–16.4，下面留出 7px 给雨、雪、闪电；
 * 符号小到 16px 也还认得出，因为每类只留最必要的两三笔。
 */
import { computed } from 'vue'

const props = defineProps({
  code: { type: Number, default: 0 },
})

const kind = computed(() => {
  const c = Number(props.code) || 0
  if (c === 0) return 'sun'
  if (c === 1) return 'partly'
  if (c === 2) return 'cloud'
  if (c === 3) return 'overcast'
  if (c === 45 || c === 48) return 'fog'
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow'
  if (c >= 95) return 'thunder'
  if (c >= 51) return 'rain'
  return 'cloud'
})
</script>

<template>
  <svg
    class="wxg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="kind === 'sun'">
      <circle cx="12" cy="12" r="4.1" />
      <path d="M12 2.4v2.3M12 19.3v2.3M2.4 12h2.3M19.3 12h2.3M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
    </template>

    <template v-else-if="kind === 'partly'">
      <circle cx="8.4" cy="8.2" r="2.5" />
      <path d="M8.4 2.6v1.5M3.4 3.6l1 1M14 3.6l-1 1M2.2 8.2h1.4" />
      <path d="M9.6 17.4h8.6a3.1 3.1 0 0 0 .2-6.2 4.6 4.6 0 0 0-8.7-.6 3.4 3.4 0 0 0-.1 6.8Z" />
    </template>

    <template v-else-if="kind === 'cloud'">
      <path d="M6.4 16.6h11.1a3.6 3.6 0 0 0 .2-7.2 5.4 5.4 0 0 0-10.2-.7 4 4 0 0 0-1.1 7.9Z" />
    </template>

    <template v-else-if="kind === 'overcast'">
      <path d="M10 8.2h6.1a2.6 2.6 0 0 0 .1-5.2 4 4 0 0 0-7.5-.5A2.9 2.9 0 0 0 10 8.2Z" />
      <path d="M5.6 18.4h11.3a3.7 3.7 0 0 0 .2-7.4 5.5 5.5 0 0 0-10.4-.7 4.1 4.1 0 0 0-1.1 8.1Z" />
    </template>

    <template v-else-if="kind === 'fog'">
      <path d="M6.4 15.4h11.1a3.6 3.6 0 0 0 .2-7.2 5.4 5.4 0 0 0-10.2-.7 4 4 0 0 0-1.1 7.9Z" />
      <path d="M5.6 19h12.8M8.4 21.8h7.2" />
    </template>

    <template v-else-if="kind === 'rain'">
      <path d="M6.4 15.4h11.1a3.6 3.6 0 0 0 .2-7.2 5.4 5.4 0 0 0-10.2-.7 4 4 0 0 0-1.1 7.9Z" />
      <path d="M8.4 18.2l-.9 3M12.2 18.2l-.9 3M16 18.2l-.9 3" />
    </template>

    <template v-else-if="kind === 'snow'">
      <path d="M6.4 15h11.1a3.6 3.6 0 0 0 .2-7.2 5.4 5.4 0 0 0-10.2-.7 4 4 0 0 0-1.1 7.9Z" />
      <path d="M8.2 18.4h.01M12.1 20.6h.01M16 18.4h.01" stroke-width="2.2" />
    </template>

    <template v-else-if="kind === 'thunder'">
      <path d="M6.4 15.4h11.1a3.6 3.6 0 0 0 .2-7.2 5.4 5.4 0 0 0-10.2-.7 4 4 0 0 0-1.1 7.9Z" />
      <path d="M13 17.4l-2.4 3.4h2.5l-1.3 2.6" stroke-width="1.3" />
    </template>
  </svg>
</template>

<style scoped>
.wxg {
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
}
</style>
