<script setup>
/**
 * 加一条收藏。原来是嵌在面板底部的一条内联表单，两个输入框挤在 940px 宽的格子里，
 * 类别根本无处可放（只能靠域名猜）。改成弹窗后，网址、名字、类别各占一行，
 * 类别既可以从已有标签里点，也可以直接敲一个新的。
 */
import { computed, nextTick, ref, watch } from 'vue'
import Modal from './Modal.vue'
import { catOptions } from '../lib/bookmarks'

const props = defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close', 'save'])

const name = ref('')
const url = ref('')
const cat = ref('')
const custom = ref('')
const customOpen = ref(false)
const urlEl = ref(null)
const customEl = ref(null)

watch(
  () => props.open,
  async (v) => {
    if (!v) return
    name.value = ''
    url.value = ''
    cat.value = ''
    custom.value = ''
    customOpen.value = false
    await nextTick()
    urlEl.value?.focus()
  },
)

const canSave = computed(() => !!url.value.trim())

function pick(label) {
  cat.value = cat.value === label ? '' : label
}

async function openCustom() {
  customOpen.value = true
  await nextTick()
  customEl.value?.focus()
}

function commitCustom() {
  const v = custom.value.trim()
  if (v) cat.value = v
  custom.value = ''
  customOpen.value = false
}

function save() {
  if (!canSave.value) return
  emit('save', { name: name.value, url: url.value, cat: cat.value })
  emit('close')
}
</script>

<template>
  <Modal :open="open" @close="emit('close')">
    <form class="dlg" @submit.prevent="save">
      <header class="dlg__hd">
        <h2>加一条收藏</h2>
        <span>05 · 收藏</span>
      </header>

      <label class="dlg__row">
        <span class="k">名字</span>
        <input v-model="name" placeholder="可空，回落域名" spellcheck="false" />
      </label>

      <label class="dlg__row">
        <span class="k">网址</span>
        <input ref="urlEl" v-model="url" placeholder="example.com 或完整链接" spellcheck="false" />
      </label>

      <div class="dlg__row dlg__row--tags">
        <span class="k">类别</span>
        <div class="dlg__tags">
          <button
            v-for="c in catOptions"
            :key="c"
            type="button"
            class="chip"
            :class="{ on: cat === c }"
            @click="pick(c)"
          >
            {{ c }}
          </button>
          <button v-if="!customOpen" type="button" class="chip chip--add" @click="openCustom">+ 自定义</button>
          <input
            v-else
            ref="customEl"
            v-model="custom"
            class="chip-input"
            placeholder="标签名，回车确认"
            maxlength="8"
            @keydown.enter.prevent="commitCustom"
            @keydown.esc.prevent="customOpen = false"
            @blur="commitCustom"
          />
        </div>
      </div>

      <footer class="dlg__ft">
        <span class="hint">不选类别就按域名猜</span>
        <button type="button" class="btn" @click="emit('close')">取消</button>
        <button type="submit" class="btn btn--primary" :disabled="!canSave">存</button>
      </footer>
    </form>
  </Modal>
</template>
