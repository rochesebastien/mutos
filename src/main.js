import { createApp } from 'vue'
import '@fontsource/montserrat/latin-700.css'
import './style.css'
import './data/settings'
import App from './App.vue'
import router from './router'

createApp(App).use(router).mount('#app')
