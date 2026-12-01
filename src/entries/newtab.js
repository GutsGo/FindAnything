/* 主题引导必须排在第一个：后面所有模块（含 settings）初始化时都要读 dataset.theme */
import '../newtab/lib/boot'
import { createApp } from 'vue'
import '@fontsource-variable/archivo'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/newsreader'
import '../styles/base.css'
import '../newtab/newtab.css'
import NewTab from '../newtab/NewTab.vue'

createApp(NewTab).mount('#app')
