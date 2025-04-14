<template>
  <header v-if="!isFullscreenPage">
    <div class="navbar">
      <img alt="Vue logo" class="logo" src="/huaxiaLogo.png" width="100" height="100" />
      <h1>{{ $t('title') }}</h1>
      <nav>
        <button @click="navigateTo('Home')">{{ $t('nav.home') }}</button>
        <button @click="navigateTo('NewPage')">{{ $t('nav.newPage') }}</button>
        <button @click="navigateTo('PrescriptionList')">{{ $t('nav.prescriptions') }}</button>
        <button @click="navigateTo('HerbList')">{{ $t('nav.herbs') }}</button>
        <button @click="navigateTo('GamePage')">{{ $t('nav.game') }}</button>
        <button @click="navigateTo('QuizPage')">{{ $t('nav.quiz') }}</button>
        <button @click="navigateTo('NewHome')">新主页</button>


        <!-- 只有登陆后且为管理员时显示管理界面入口 -->
        <button v-if="authStore.token && authStore.user && authStore.user.role === 'admin'" @click="navigateTo('AdminPage')">{{ $t('nav.management') }}</button>

        <button v-if="!authStore.user" @click="navigateTo('Login')">{{ $t('nav.login') }}</button>
        <button v-if="!authStore.user" @click="navigateTo('Register')">{{ $t('nav.register') }}</button>

        <button v-if="authStore.user" @click="navigateTo('PersonalPage')">{{ $t('nav.personal') }}</button>
        <button v-if="authStore.user" @click="handleLogout">{{ $t('nav.logout') }}</button>

        <!-- 语言切换 -->
        <button @click="switchLanguage">{{ $t('switch_language') }}</button>
      </nav>
    </div>
  </header>

  <main>
    <router-view></router-view>
  </main>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'

const fullscreenPages = ['NewHome'] // 在这些页面中不显示 header
const isFullscreenPage = computed(() => fullscreenPages.includes(route.name))

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { locale } = useI18n()

const navigateTo = (pageName) => {
  router.push({ name: pageName, params: { lang: locale.value } })
}

// 退出登录
const handleLogout = () => {
  authStore.logout()
  router.push(`/${locale.value}/login`)
}

// 切换语言
const switchLanguage = () => {
  const newLang = locale.value === 'zh' ? 'en' : 'zh'
  locale.value = newLang
  router.push({ path: `/${newLang}${route.path.substring(3)}` }) // 保持当前路径，但切换语言
}
</script>

<style scoped>
header {
  background-color: #d7efeb;
  padding: 15px;
  color: #000000;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 60px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

@media (prefers-color-scheme: dark) {
  header{
    background-color: #000000;
    color: white;
  }

}

main {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.navbar {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo {
  height: 50px;
}

nav {
  display: flex;
  gap: 10px;
}

button {
  padding: 8px 15px;
  background-color: white;
  color: #4CAF50;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
}

button:hover {
  background-color: #ddd;
}
</style>
