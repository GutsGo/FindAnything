<script setup>
/**
 * 浮层外壳：一块压满屏幕的墨色，里面一张纸。
 * Esc 关、点遮罩关，开着的时候锁住整页快捷键。
 */
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { lockModal } from '../lib/ui'

const props = defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close'])

let locked = false

watch(
  () => props.open,
  (v) => {
    if (v && !locked) {
      locked = true
      lockModal(1)
    } else if (!v && locked) {
      locked = false
      lockModal(-1)
    }
  },
  { immediate: true },
)

function onKey(e) {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKey, true))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey, true)
  if (locked) {
    locked = false
    lockModal(-1)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal" @click.self="emit('close')">
      <div class="modal__box" role="dialog" aria-modal="true">
        <slot />
      </div>
    </div>
  </Teleport>
</template>
