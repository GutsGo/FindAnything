import { computed, reactive, watch } from 'vue'
import { load, save, uid } from './store'
import { WEEK_CN, dayDelta, ymd } from './time'

/**
 * 待办。
 *
 * 定位是「今天真要做的几件事」，不是任务管理系统：没有项目、没有优先级、
 * 没有标签。一条待办只有文本、完成与否、以及它是哪天记的。
 * 这样它才敢在新标签页上占那 4 行——多一个字段，它就该搬去别的软件了。
 */

const KEY = 'todos.v1'

/* 首次打开不是白板，是这件事本身还没做完的几项。 */
const seed = [
  { id: 's1', text: '把三张方向稿里的格栅定成 12 栏', done: true, due: ymd(), createdAt: Date.now() - 7200000, doneAt: Date.now() - 5400000 },
  { id: 's2', text: '待办并进「今日」，补空态', done: true, due: ymd(), createdAt: Date.now() - 7000000, doneAt: Date.now() - 3600000 },
  { id: 's3', text: '导入浏览器书签，按文件夹分卷', done: false, due: ymd(), createdAt: Date.now() - 6000000, doneAt: null },
  { id: 's4', text: '给资讯接真 RSS', done: false, due: ymd(), createdAt: Date.now() - 5000000, doneAt: null },
]

export const todoState = reactive({ items: load(KEY, seed) })

watch(
  () => todoState.items,
  (v) => save(KEY, v),
  { deep: true },
)

const sortKey = (t) => (t.due ? new Date(`${t.due}T00:00:00`).getTime() : t.createdAt)

/** 没做完的：按到期日排，没写日期的按记下的时间 */
export const openTodos = computed(() =>
  todoState.items.filter((t) => !t.done).sort((a, b) => sortKey(a) - sortKey(b)),
)

/** 今天做完的：留在原位，别让勾掉的东西瞬间消失（那会让人以为自己删了） */
export const doneToday = computed(() =>
  todoState.items.filter((t) => t.done && t.doneAt && ymd(new Date(t.doneAt)) === ymd()),
)

export const todayTodos = computed(() => [...openTodos.value, ...doneToday.value])

export const doneCount = computed(() => doneToday.value.length)
export const allCount = computed(() => todayTodos.value.length)

/** 空态里那一行「下一条」：从明天往后找最近的一条，让空格也有信息 */
export const nextUp = computed(() => {
  const today = ymd()
  const next = todoState.items
    .filter((t) => !t.done && t.due && dayDelta(t.due, today) > 0)
    .sort((a, b) => sortKey(a) - sortKey(b))[0]
  if (!next) return null
  const d = new Date(`${next.due}T00:00:00`)
  return { when: `周${WEEK_CN[d.getDay()]}`, text: next.text }
})

export function addTodo(text, due = ymd()) {
  const v = text.trim()
  if (!v) return null
  const t = { id: uid(), text: v, done: false, due, createdAt: Date.now(), doneAt: null }
  todoState.items.push(t)
  return t
}

export function toggleTodo(id) {
  const t = todoState.items.find((x) => x.id === id)
  if (!t) return
  t.done = !t.done
  t.doneAt = t.done ? Date.now() : null
}

export function updateTodo(id, text) {
  const t = todoState.items.find((x) => x.id === id)
  const v = text.trim()
  if (!t) return
  if (!v) return removeTodo(id)
  t.text = v
}

export function removeTodo(id) {
  const i = todoState.items.findIndex((x) => x.id === id)
  if (i < 0) return null
  const [gone] = todoState.items.splice(i, 1)
  return gone
}

export function restoreTodo(item, at) {
  if (item) todoState.items.splice(at ?? todoState.items.length, 0, item)
}
