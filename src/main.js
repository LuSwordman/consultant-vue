import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// Font Awesome - 使用完整版本
import '@fortawesome/fontawesome-free/css/all.min.css'

const app = createApp(App)

app.use(ElementPlus)
app.use(router)

app.mount('#app')
