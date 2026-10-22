import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './styles/index.css'
import './styles/embed.css'
import './styles/cockpit.css'
import App from './App.vue'
import HuDialog from './components/HuDialog.vue'
import router from './router'

// 主题持久化：亮色 / 暗色
if (localStorage.getItem('hydro-theme') === 'dark') {
  document.documentElement.classList.add('dark')
}

// 大屏 iframe 嵌入路由：自动隐藏页面自身的工具栏/侧栏
if (window.location.pathname.indexOf('/embed/') === 0 || new URLSearchParams(window.location.search).has('embed')) {
  document.body.classList.add('embed-mode')
}

const app = createApp(App)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.component('HuDialog', HuDialog)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
