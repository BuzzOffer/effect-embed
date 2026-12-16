import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router/index.ts'
import './assets/styles/main.css'
import '@flaticon/flaticon-uicons/css/all/all.css'
import './plugins/chartjs.ts'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
