import { createRouter, createWebHistory } from 'vue-router';
import HomePage from './components/HomePage.vue';
import NewPage from './components/NewPage.vue';
import Login from './components/Login.vue';
import Register from './components/Register.vue';
import Dashboard from './components/Dashboard.vue';
import PrescriptionList from './components/PrescriptionList.vue'; // 药方百科主页
import PrescriptionDetail from './components/PrescriptionDetail.vue'; // 药方详情页
import HerbList from './components/HerbList.vue';  // 药材百科主页
import HerbDetail from './components/HerbDetail.vue'; // 药材详情页
import GamePage from './components/GamePage.vue'; // 新增：小游戏页面
import { useAuthStore } from '@/stores/authStore';

const routes = [
    { path: '/', name: 'Home', component: HomePage },
    { path: '/new-page', name: 'NewPage', component: NewPage },
    { path: '/login', name: 'Login', component: Login },
    { path: '/register', name: 'Register', component: Register },
    { path: '/dashboard', name: 'Dashboard', component: Dashboard, meta: { requiresAuth: true } },
    { path: '/prescriptions', name: 'PrescriptionList', component: PrescriptionList },
    { path: '/prescriptions/:id', name: 'PrescriptionDetail', component: PrescriptionDetail, props: true },
    { path: '/herbs', name: 'HerbList', component: HerbList },
    { path: '/herbs/:id', name: 'HerbDetail', component: HerbDetail, props: true },
    { path: '/game', name: 'GamePage', component: GamePage }  // 新增：游戏页面路由
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

// 认证路由守卫
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();
    if (to.meta.requiresAuth && !authStore.token) {
        next('/login');
    } else {
        next();
    }
});

export default router;


