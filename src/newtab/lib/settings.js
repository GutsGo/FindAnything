import { reactive, watch } from 'vue'
import { load, save } from './store'

/**
 * 一页设置，全都小到不值得开一个设置页：
 * 主题、搜索引擎、以及「刚才删掉的那条」的撤销。
 */

export const ENGINES = [
  { id: 'bing', label: 'BING', url: 'https://cn.bing.com/search?q=' },
  { id: 'google', label: 'GOOGLE', url: 'https://www.google.com/search?q=' },
  { id: 'baidu', label: '百度', url: 'https://www.baidu.com/s?wd=' },
  { id: 'ddg', label: 'DUCKDUCKGO', url: 'https://duckduckgo.com/?q=' },
  { id: 'github', label: 'GITHUB', url: 'https://github.com/search?q=' },
]

const themeNow = () => document.documentElement.dataset.theme || 'light'

export const settings = reactive({
  engine: load('engine', 'bing'),
  theme: themeNow(),
})

watch(
  () => settings.engine,
  (v) => save('engine', v),
)

watch(
  () => settings.theme,
  (t) => {
    document.documentElement.dataset.theme = t
    document.documentElement.style.background = t === 'dark' ? '#141614' : '#f6f5f2'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#141614' : '#f6f5f2')
    save('theme', t)
  },
)

export const engine = () => ENGINES.find((e) => e.id === settings.engine) ?? ENGINES[0]

export function cycleEngine(dir = 1) {
  const i = ENGINES.findIndex((e) => e.id === settings.engine)
  const n = (i + dir + ENGINES.length) % ENGINES.length
  settings.engine = ENGINES[n].id
}

export function toggleTheme() {
  settings.theme = settings.theme === 'dark' ? 'light' : 'dark'
}

/* ——— 页脚那条撤销提示 ——————————————————————————————— */
export const toast = reactive({ msg: '', actionLabel: '', action: null, id: 0 })

let timer = 0

export function notify(msg, actionLabel = '', action = null) {
  toast.msg = msg
  toast.actionLabel = actionLabel
  toast.action = action
  toast.id++
  clearTimeout(timer)
  timer = setTimeout(clearToast, 5200)
}

export function clearToast() {
  toast.msg = ''
  toast.actionLabel = ''
  toast.action = null
}
