<template>
  <header v-if="!isFullscreenPage">
    <div>
      <button class="hamburger" @click="toggleSidebar">☰</button>
    </div>
  </header>

  <aside class="sidebar" :class="{ open: isSidebarOpen }">
    <button class="close-btn" @click="toggleSidebar">×</button>
    <nav class="sidebar-nav">
      <button @click="navigateTo('Home')">{{ $t('nav.home') }}</button>
      <button @click="navigateTo('NewPage')">{{ $t('nav.newPage') }}</button>
      <button @click="navigateTo('PrescriptionList')">{{ $t('nav.prescriptions') }}</button>
      <button @click="navigateTo('HerbList')">{{ $t('nav.herbs') }}</button>
      <button @click="navigateTo('GamePage')">{{ $t('nav.game') }}</button>
      <button @click="navigateTo('QuizPage')">{{ $t('nav.quiz') }}</button>
      <button v-if="authStore.token && authStore.user && authStore.user.role === 'admin'" @click="navigateTo('AdminPage')">{{ $t('nav.management') }}</button>
      <button v-if="!authStore.user" @click="navigateTo('Login')">{{ $t('nav.login') }}</button>
      <button v-if="!authStore.user" @click="navigateTo('Register')">{{ $t('nav.register') }}</button>
      <button v-if="authStore.user" @click="navigateTo('PersonalPage')">{{ $t('nav.personal') }}</button>
      <button v-if="authStore.user" @click="handleLogout">{{ $t('nav.logout') }}</button>
      <button @click="switchLanguage">{{ $t('switch_language') }}</button>
    </nav>
  </aside>
  <transition name="overlay-fade">
    <div class="overlay" v-if="isSidebarOpen" @click="toggleSidebar"></div>
  </transition>

  <main>
    <router-view></router-view>
  </main>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'

const fullscreenPages = ['NewHome'] // 在这些页面中不显示 header
const isFullscreenPage = computed(() => fullscreenPages.includes(route.name))

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { locale } = useI18n()

const isSidebarOpen = ref(false)
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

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
  background-color: transparent;
  padding: 0;
  height: auto;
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

/* .logo {
  height: 50px;
} */

.hamburger {
  background: none;
  color:#aaaaaa;
  border: none;
  font-size: 64px;
  cursor: pointer;
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 8px;
}

.sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 25%;
  height: 100%;
  background-color: #333;
  transform: translateX(100%);
  transition: transform 0.3s ease;
  z-index: 1001;
  padding: 20px;
}

.sidebar.open {
  transform: translateX(0);
}

.close-btn {
  background: none;
  border: none;
  font-size: 64px;
  color:#aaaaaa;
  cursor: pointer;
  display: block;
  margin-left: auto;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

.sidebar-nav button {
  background: none;
  border: none;
  color: white;
  text-align: left;
  padding: 10px 0;
  font-size: 18px;
  width: 100%;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0;
}
.sidebar-nav button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  backdrop-filter: blur(4px);
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 1000;
  opacity: 1;
}

/* Overlay fade animation */
.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.3s ease;
}
.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}
.overlay-fade-enter-to,
.overlay-fade-leave-from {
  opacity: 1;
}
</style>
