// src/router.js
import { createRouter, createWebHistory } from 'vue-router';
import HomePage from './components/HomePage.vue';  // 导入 HomePage 组件
import NewPage from './components/NewPage.vue';    // 导入 NewPage 组件

const routes = [
    {
        path: '/',
        name: 'Home',
        component: HomePage,  // 显示首页
    },
    {
        path: '/new-page',
        name: 'NewPage',
        component: NewPage,  // 显示新页面
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;

