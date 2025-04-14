import './assets/css/main.css';
import { createApp } from 'vue';
import { createPinia } from 'pinia'; // ✅ 引入 Pinia
import App from './App.vue';
import router from './router';  // 引入路由
import i18n from './i18n'
import animateOnScroll from '/src/assets/directives/animateOnScroll'
import '@/assets/css/base.css';
import '@/assets/css/layout.css';
import '@/assets/css/component.css';
import '@/assets/css/animation.css';

const app = createApp(App);
const pinia = createPinia();

app.directive('animate-on-scroll', animateOnScroll)
app.use(i18n)
app.use(pinia); // ✅ 先注册 Pinia
app.use(router); // ✅ 再注册 Vue Router
app.mount('#app'); // ✅ 最后挂载 Vue 应用
