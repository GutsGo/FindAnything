<script setup>
/**
 * 二次确认。删除是不可逆的动作，一次点击就没了太轻率——
 * 所以中间插一张纸：说清删的是哪一条，给一个明确的「移除」。
 *
 * 焦点默认落在「取消」上：手滑敲回车，最坏的结果是没删掉。
 */
import { nextTick, ref, watch } from 'vue'
import Modal from './Modal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '确认移除' },
  detail: { type: String, default: '' },
  confirmLabel: { type: String, default: '移除' },
})
const emit = defineEmits(['close', 'confirm'])

const cancelEl = ref(null)

watch(
  () => props.open,
  async (v) => {
    if (!v) return
    await nextTick()
    cancelEl.value?.focus()
  },
)
</script>

<template>
  <Modal :open="open" @close="emit('close')">
    <div class="dlg dlg--confirm">
      <header class="dlg__hd">
        <h2>{{ title }}</h2>
        <span>确认</span>
      </header>

      <p class="dlg__body">{{ detail }}</p>

      <footer class="dlg__ft">
        <span class="hint">Esc 取消</span>
        <button ref="cancelEl" type="button" class="btn" @click="emit('close')">取消</button>
        <button type="button" class="btn btn--danger" @click="emit('confirm')">{{ confirmLabel }}</button>
      </footer>
    </div>
  </Modal>
</template>
