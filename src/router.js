import { createRouter, createWebHistory } from 'vue-router'
import HomePage from './components/HomePage.vue'
import NewPage from './components/NewPage.vue'
import Login from './components/Login.vue'
import Register from './components/Register.vue'
import Dashboard from './components/Dashboard.vue'
import PrescriptionList from './components/PrescriptionList.vue'
import PrescriptionDetail from './components/PrescriptionDetail.vue'
import HerbList from './components/HerbList.vue'
import HerbDetail from './components/HerbDetail.vue'
import GamePage from './components/GamePage.vue'
import QuizPage from './components/QuizPage.vue'
import AdminPage from './components/AdminPage.vue'
import HerbManagement from './components/admin/HerbManagement.vue'
import PrescriptionManagement from './components/admin/PrescriptionManagement.vue'
import { useAuthStore } from '@/stores/authStore'
import i18n from './i18n'

const routes = [
    { path: '/:lang/home', name: 'Home', component: HomePage },
    { path: '/:lang/new-page', name: 'NewPage', component: NewPage },
    { path: '/:lang/login', name: 'Login', component: Login },
    { path: '/:lang/register', name: 'Register', component: Register },
    { path: '/:lang/dashboard', name: 'Dashboard', component: Dashboard, meta: { requiresAuth: true } },
    { path: '/:lang/prescriptions', name: 'PrescriptionList', component: PrescriptionList },
    { path: '/:lang/prescriptions/:id', name: 'PrescriptionDetail', component: PrescriptionDetail, props: true },
    { path: '/:lang/herbs', name: 'HerbList', component: HerbList },
    { path: '/:lang/herbs/:id', name: 'HerbDetail', component: HerbDetail, props: true },
    { path: '/:lang/game', name: 'GamePage', component: GamePage },
    { path: '/:lang/quiz', name: 'QuizPage', component: QuizPage },
    // 新增的管理页面路由，带有子路由
    {
        path: '/:lang/admin',
        name: 'AdminPage',
        component: AdminPage,
        meta: { requiresAuth: true, requiresAdmin: true },
        children: [
            { path: 'herbs', name: 'HerbManagement', component: HerbManagement },
            { path: 'prescriptions', name: 'PrescriptionManagement', component: PrescriptionManagement },
            // 你可以继续添加其他管理页面子路由
        ]
    },
    // 处理根路径，默认重定向到 `/zh/home`
    { path: '/', redirect: '/zh/home' },
    // 处理未知语言，重定向到默认语言（中文）
    { path: '/:lang(.*)*', redirect: '/zh/home' }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 认证路由守卫 & 语言切换
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()
    const lang = to.params.lang

    // 只允许 'zh' 和 'en' 作为语言
    if (!['zh', 'en'].includes(lang)) {
        return next('/zh/home')
    }

    // 切换 i18n 语言
    i18n.global.locale = lang

    // 检查是否需要登录
    if (to.meta.requiresAuth && !authStore.token) {
        return next(`/${lang}/login`)
    }

    // 检查是否需要管理员权限
    if (to.meta.requiresAdmin && (!authStore.user || authStore.user.role !== 'admin')) {
        // 这里可根据需求重定向到首页或者显示无权限提示页面
        return next(`/${lang}/home`)
    }

    next()
})

export default router
