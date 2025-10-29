import "@/assets/css/app.css";

import { createApp } from 'vue'
import App from '@/App.vue'
import { vuetify } from '@/configs/vuetify'
import { PerfectScrollbarPlugin  } from 'vue3-perfect-scrollbar'
import 'vue3-perfect-scrollbar/style.css';
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from "@/router/index.js";
import { i18n } from './localization/index'
import {filters} from "@/utils/filters.js";
import "@/configs/broadcast.js";
import pinia from "./pinia";
import vue3GoogleLogin from 'vue3-google-login'

const app = createApp(App)

app.use(vuetify).use(ElementPlus).use(PerfectScrollbarPlugin).use(router).use(i18n).use(pinia)
app.use(vue3GoogleLogin, {
    clientId: import.meta.env.VITE_APP_GOOGLE_CLIENT_ID
});

app.config.globalProperties.$filters = filters;

app.mount('#app')

import '@/style.css'
