import { createRouter, createWebHistory } from 'vue-router'
import HomePage from './components/HomePage.vue'
import NewPage from './components/NewPage.vue'
import Login from './components/Login.vue'
import Register from './components/Register.vue'
import PersonalPage from './components/PersonalPage.vue'
import PrescriptionList from './components/wiki/PrescriptionList.vue'
import PrescriptionDetail from './components/wiki/PrescriptionDetail.vue'
import HerbList from './components/wiki/HerbList.vue'
import HerbDetail from './components/wiki/HerbDetail.vue'
import GamePage from './components/game/GamePage.vue'
import QuizPage from './components/quiz/QuizPage.vue'
import AdminPage from './components/admin/AdminPage.vue'
import HerbManagement from './components/admin/HerbManagement.vue'
import PrescriptionManagement from './components/admin/PrescriptionManagement.vue'
import { useAuthStore } from '@/stores/authStore'
import i18n from './i18n'
import UserManagement from "@/components/admin/UserManagement.vue";
// 新增首页图片管理页面
import HomepageManagement from './components/admin/HomepageManagement.vue'
import NewHomePage from "@/components/NewHomePage.vue";
import story1 from "@/components/story/story1.vue";
import StoryHome from "@/components/story/StoryHome.vue";
import LogManagement from './components/admin/LogManagement.vue'
import HerbGame from "@/components/game/HerbGame.vue";
import PrescriptionGame from "@/components/game/PrescriptionGame.vue";
import storyUncompletePage from "@/components/story/storyUncompletePage.vue";

const routes = [
    { path: '/:lang/home', name: 'Home', component: HomePage },
    { path: '/:lang/new-page', name: 'NewPage', component: NewPage },
    { path: '/:lang/login', name: 'Login', component: Login },
    { path: '/:lang/register', name: 'Register', component: Register },
    { path: '/:lang/personal', name: 'PersonalPage', component: PersonalPage, meta: { requiresAuth: true } },
    { path: '/:lang/prescriptions', name: 'PrescriptionList', component: PrescriptionList },
    { path: '/:lang/prescriptions/:id', name: 'PrescriptionDetail', component: PrescriptionDetail, props: true },
    { path: '/:lang/herbs', name: 'HerbList', component: HerbList },
    { path: '/:lang/herbs/:id', name: 'HerbDetail', component: HerbDetail, props: true },
    { path: '/:lang/game', name: 'GamePage', component: GamePage },
    { path: '/:lang/quiz', name: 'QuizPage', component: QuizPage },
    { path: '/:lang/story', name: 'Story', component: StoryHome },
    { path: '/:lang/game/herbGame', name: 'HerbGame', component: HerbGame },
{ path: '/:lang/game/prescriptionGame', name: 'PrescriptionGame', component: PrescriptionGame },


    // 新增：动态路由，用于加载故事页面
    {
        path: '/:lang/story/:storyId',  // 动态路径，根据 storyId 加载具体的故事页面
        name: 'story1',
        component: story1,
        props: true  // 启用 props，使得 storyId 可以作为组件的 prop 传递
    },
    {
        path: '/:lang/story/UncompletedPage/:storyId',
        name: 'storyUncompletePage',
        component: storyUncompletePage,
        props: true
    },

    // 新增的管理页面路由，带有子路由
    {
        path: '/:lang/admin',
        name: 'AdminPage',
        component: AdminPage,
        meta: { requiresAuth: true, requiresAdmin: true },
        redirect: to => `/${to.params.lang}/admin/herbs`, // 当访问 /:lang/admin 时自动重定向到 /:lang/admin/herbs
        children: [
            { path: 'herbs', name: 'HerbManagement', component: HerbManagement, props: true },
            { path: 'prescriptions', name: 'PrescriptionManagement', component: PrescriptionManagement, props: true },
            { path: 'users', name: 'UserManagement', component: UserManagement, props: true },
            { path: 'log',           name: 'LogManagement',         component: LogManagement,         props: true },
            // 新增：首页图片管理路由
            { path: 'homepage', name: 'HomepageManagement', component: HomepageManagement, props: true }
        ]
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 认证路由守卫 & 语言切换
router.beforeEach(async (to, from, next) => {
    // console.log('目标路由:', to)
    const authStore = useAuthStore()
    const lang = to.params.lang

    // 只允许 'zh' 和 'en' 作为语言
    if (!['zh', 'en'].includes(lang)) {
        console.log(`不允许的语言 ${lang}，重定向到 /zh/home`)
        return next('/zh/home')
    }

    // 切换 i18n 语言
    i18n.global.locale = lang
    console.log(`当前语言设置为: ${lang}`)

    // 如果 token 存在但用户信息为空，则尝试加载用户信息
    if (authStore.token && !authStore.user) {
        try {
            await authStore.fetchUserInfo();
        } catch (error) {
            console.error('加载用户信息失败', error);
        }
    }

    // 检查是否需要登录
    if (to.meta.requiresAuth && !authStore.token) {
        console.log('需要登录，但没有 token，重定向到登录页面')
        return next(`/${lang}/login`)
    }

    // 检查是否需要管理员权限
    if (to.meta.requiresAdmin && (!authStore.user || authStore.user.role !== 'admin')) {
        console.log('没有管理员权限，重定向到主页')
        return next(`/${lang}/home`)
    }

    next()
})



export default router
