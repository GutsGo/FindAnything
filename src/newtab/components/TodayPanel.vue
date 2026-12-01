<script setup>
/**
 * 03 今日。
 *
 * 待办是低频功能，可能一条都没有——所以它没有独立的地盘，而是和日期同框。
 * 空的时候不是留一个黑洞，而是一张有信息的卡：今天没记 / 怎么记 / 下一条是什么。
 *
 * 操作全在一行里：点方框勾掉，双击文字改名，悬停出 ✕。
 * 删除要点两下——✕ 先弹确认，确认之后才真的删，删完还能撤。
 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import Panel from './Panel.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { addTodo, allCount, doneCount, nextUp, removeTodo, restoreTodo, todayTodos, toggleTodo, updateTodo } from '../lib/todos'
import { clearToast, notify } from '../lib/settings'
import { WEEK_CN, dayDelta, pad2 } from '../lib/time'

/**
 * 右侧那一列写什么：做完的写几点做完的，没做的写它属于哪天。
 * 原来那里只有一个孤零零的 ✓，占着位置却不提供信息。
 */
function mark(t) {
  if (t.done && t.doneAt) {
    const d = new Date(t.doneAt)
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  }
  if (!t.due) return ''
  const delta = dayDelta(t.due)
  if (delta === 0) return '今天'
  if (delta === 1) return '明天'
  if (delta === -1) return '昨天'
  return `周${WEEK_CN[new Date(`${t.due}T00:00:00`).getDay()]}`
}

/* 页面可能开一整天，日期得自己往前走 */
const now = ref(new Date())
const tick = setInterval(() => (now.value = new Date()), 30000)
onBeforeUnmount(() => clearInterval(tick))

const dateNum = computed(() => `${pad2(now.value.getMonth() + 1)}.${pad2(now.value.getDate())}`)
const weekCn = computed(() => `星期${WEEK_CN[now.value.getDay()]}`)

const adding = ref(false)
const draft = ref('')
const addEl = ref(null)
const editingId = ref(null)
const editDraft = ref('')
const editEl = ref(null)

async function startAdd() {
  adding.value = true
  draft.value = ''
  await nextTick()
  addEl.value?.focus()
}

/** Enter 连记：收下这一条，光标留在原地等下一句 */
function commitAdd(keep = true) {
  const t = addTodo(draft.value)
  draft.value = ''
  if (!t) {
    adding.value = false
    return
  }
  if (keep) nextTick(() => addEl.value?.focus())
}

/** 失焦就收：点了别处还赖着输入框，是最招人烦的那种交互 */
function onBlur() {
  addTodo(draft.value)
  draft.value = ''
  adding.value = false
}

async function startEdit(t) {
  editingId.value = t.id
  editDraft.value = t.text
  await nextTick()
  editEl.value?.select()
}

function commitEdit(t) {
  if (editingId.value !== t.id) return
  updateTodo(t.id, editDraft.value)
  editingId.value = null
}

const pending = ref(null)

function askRemove(t) {
  pending.value = t
}

function confirmRemove() {
  const t = pending.value
  pending.value = null
  if (!t) return
  const gone = removeTodo(t.id)
  const at = todayTodos.value.length
  notify(`已移除「${t.text.slice(0, 14)}${t.text.length > 14 ? '…' : ''}」`, '撤销', () => {
    restoreTodo(gone, at)
    clearToast()
  })
}

defineExpose({ startAdd })
</script>

<template>
  <Panel no="03" title="今日" kind="today">
    <template #right>
      <em>还剩 {{ pad2(allCount - doneCount) }} 条</em>
    </template>

    <div class="bd">
      <div class="tdy">
        <div class="tdy__d">
          <span class="n">{{ dateNum }}</span>
          <span class="w">{{ weekCn }}</span>
        </div>
      </div>

      <ul v-if="todayTodos.length || adding" class="tl">
        <li v-if="adding" class="newrow">
          <i class="b" />
          <input
            ref="addEl"
            v-model="draft"
            placeholder="今天要做什么…"
            @keydown.enter="commitAdd()"
            @keydown.esc="adding = false"
            @blur="onBlur"
          />
          <span class="m">↵</span>
        </li>
        <li v-for="t in todayTodos" :key="t.id" :class="{ dn: t.done }">
          <i class="b" role="checkbox" :aria-checked="t.done" tabindex="0" @click="toggleTodo(t.id)" @keydown.space.prevent="toggleTodo(t.id)" />
          <input
            v-if="editingId === t.id"
            ref="editEl"
            v-model="editDraft"
            @keydown.enter="commitEdit(t)"
            @keydown.esc="editingId = null"
            @blur="commitEdit(t)"
          />
          <span v-else class="x" @click="toggleTodo(t.id)" @dblclick="startEdit(t)">{{ t.text }}</span>
          <span class="m">{{ mark(t) }}</span>
          <button class="kill" title="移除" @click.stop="askRemove(t)">✕</button>
        </li>
      </ul>

      <div v-else class="tl-empty-wrap">
        <div class="tl-empty" role="button" tabindex="0" @click="startAdd" @keydown.enter="startAdd">
          <p class="t">今天什么都没记。</p>
          <p class="s">按 N 记一条 · 只写今天真要做的</p>
          <div v-if="nextUp" class="nx">
            <span class="k">下一条</span>
            <span class="v">{{ nextUp.when }} · {{ nextUp.text }}</span>
          </div>
        </div>
      </div>

      <div class="tdy__foot">
        <span>完成 <b>{{ pad2(doneCount) }}</b> / <b>{{ pad2(allCount) }}</b></span>
        <button @click="startAdd">N 新待办</button>
      </div>
    </div>

    <ConfirmDialog
      :open="!!pending"
      title="删掉这条待办？"
      :detail="pending ? pending.text : ''"
      @close="pending = null"
      @confirm="confirmRemove"
    />
  </Panel>
</template>
