import { computed, ref } from 'vue'

/**
 * 浮层锁。
 *
 * 弹窗开着的时候，整页的快捷键必须失效——不然你在「加收藏」的输入框外面敲一个 n，
 * 后面那层页面照样给你弹一条待办出来。这里用一个深度计数，保证嵌套浮层也对。
 */
const depth = ref(0)

export const modalOpen = computed(() => depth.value > 0)

export function lockModal(delta = 1) {
  depth.value = Math.max(0, depth.value + delta)
}
