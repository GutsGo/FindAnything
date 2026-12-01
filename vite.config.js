import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * 两个入口，一份产物：
 *   index.html — 新标签页（Chrome MV3 的 newtab 指向它）
 *   wall.html  — 原来的索引字墙，从收藏面板跳过去看全文
 *
 * base 用 './' 是为了扩展形态：chrome-extension:// 下没有站点根路径，
 * 绝对路径 /assets/... 会直接 404。
 */
const entry = (f) => fileURLToPath(new URL(f, import.meta.url))

export default defineConfig({
  base: './',
  plugins: [vue()],
  build: {
    rollupOptions: {
      input: {
        newtab: entry('./index.html'),
        wall: entry('./wall.html'),
      },
    },
  },
})
