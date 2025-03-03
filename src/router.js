// src/router.js
import { createRouter, createWebHistory } from 'vue-router';
import HomePage from './components/HomePage.vue';  // 导入 HomePage 组件
import NewPage from './components/NewPage.vue';    // 导入 NewPage 组件
import Login from './components/Login.vue';       // 登录页面
import Register from './components/Register.vue'; // 注册页面
import Dashboard from './components/Dashboard.vue'; // 受保护页面
import { useAuthStore } from '@/stores/authStore'; // 引入 Pinia 认证存储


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
    {
        path: '/login',
        name: 'Login',
        component: Login,
    },
    {
        path: '/register',
        name: 'Register',
        component: Register,
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true }, // 需要登录权限
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

//添加路由守卫，保护需要登录的页面
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();

    if (to.meta.requiresAuth && !authStore.token) {
        next('/login'); // 未登录，跳转到登录页面
    } else {
        next();
    }
});

export default router;

