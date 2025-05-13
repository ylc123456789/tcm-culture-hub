<template>
  <!-- 折叠状态图标条，仅在侧边栏关闭时显示 -->
  <div :class="{ 'force-dark-nav': route.name === 'HerbGame' || route.name === 'GamePage' }">
  <aside
      class="sidebar-collapsed"
      v-if="!isSidebarOpen"
  >
    <!-- 上半部分图标 -->
    <div class="icon-group">
      <button class="icon-btn" @click="navigateTo('Home')" :title="$t('nav.home')">
        <HomeIcon />
      </button>
      <button class="icon-btn" @click="navigateTo('PrescriptionList')" :title="$t('nav.prescriptions')">
        <ClipboardDocumentListIcon />
      </button>
      <button class="icon-btn" @click="navigateTo('HerbList')" :title="$t('nav.herbs')">
        <SparklesIcon />
      </button>
      <button class="icon-btn" @click="navigateTo('GamePage')" :title="$t('nav.game')">
        <PuzzlePieceIcon />
      </button>
      <button class="icon-btn" @click="navigateTo('QuizPage')" :title="$t('nav.quiz')">
        <QuestionMarkCircleIcon />
      </button>
      <!-- 新增“故事模式”图标 -->
      <button class="icon-btn" @click="navigateTo('Story')" :title="$t('nav.newPage')">
        <BookOpenIcon />
      </button>

      <!-- 管理员专用 -->
      <button
          v-if="authStore.token && authStore.user?.role === 'admin'"
          class="icon-btn"
          @click="navigateTo('AdminPage')"
          :title="$t('nav.admin')"
      >
        <Cog6ToothIcon />
      </button>

      <!-- 登录/注册 -->
      <button v-if="!authStore.user" class="icon-btn" @click="navigateTo('Login')" :title="$t('nav.login')">
        <KeyIcon />
      </button>
      <button v-if="!authStore.user" class="icon-btn" @click="navigateTo('Register')" :title="$t('nav.register')">
        <PencilSquareIcon />
      </button>

      <!-- 个人中心/退出 -->
      <button v-if="authStore.user" class="icon-btn" @click="navigateTo('PersonalPage')" :title="$t('nav.personal')">
        <UserIcon />
      </button>
      <button v-if="authStore.user" class="icon-btn" @click="handleLogout" :title="$t('nav.logout')">
        <ArrowRightOnRectangleIcon />
      </button>

      <!-- 语言切换 -->
      <button class="icon-btn" @click="switchLanguage" :title="$t('switch_language')">
        <GlobeAltIcon />
      </button>
    </div>

    <!-- 底部展开按钮 -->
    <button class="hamburger" @click="toggleSidebar" :title="$t('nav.open')">
      <Bars3Icon />
    </button>
  </aside>
  </div>
  <!-- 展开状态侧边栏（原有样式） -->
  <aside class="sidebar" :class="{ open: isSidebarOpen }">
    <button class="close-btn" @click="toggleSidebar">×</button>
    <nav class="sidebar-nav">
      <button @click="navigateTo('Home')">{{ $t('nav.home') }}</button>
      <button @click="navigateTo('PrescriptionList')">{{ $t('nav.prescriptions') }}</button>
      <button @click="navigateTo('HerbList')">{{ $t('nav.herbs') }}</button>
      <button @click="navigateTo('GamePage')">{{ $t('nav.game') }}</button>
      <button @click="navigateTo('QuizPage')">{{ $t('nav.quiz') }}</button>
      <button @click="navigateTo('Story')">{{ $t('nav.newPage') }}</button>
      <button
          v-if="authStore.token && authStore.user?.role === 'admin'"
          @click="navigateTo('AdminPage')"
      >{{ $t('nav.management') }}</button>
      <button v-if="!authStore.user" @click="navigateTo('Login')">{{ $t('nav.login') }}</button>
      <button v-if="!authStore.user" @click="navigateTo('Register')">{{ $t('nav.register') }}</button>
      <button v-if="authStore.user" @click="navigateTo('PersonalPage')">{{ $t('nav.personal') }}</button>
      <button v-if="authStore.user" @click="handleLogout">{{ $t('nav.logout') }}</button>
      <button @click="switchLanguage">{{ $t('switch_language') }}</button>
    </nav>
  </aside>

  <!-- 遮罩层 & 主内容区保持不变 -->
  <transition name="overlay-fade">
    <div class="overlay" v-if="isSidebarOpen" @click="toggleSidebar"></div>
  </transition>
  <main>
    <keep-alive include="HerbGame">
      <router-view />
    </keep-alive>
  </main>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'

// 正确的 Heroicons v2 outline 图标名称
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  SparklesIcon,
  PuzzlePieceIcon,
  QuestionMarkCircleIcon,
  Cog6ToothIcon,
  KeyIcon,
  PencilSquareIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  GlobeAltIcon,
  Bars3Icon,
  BookOpenIcon    // ← 新增
} from '@heroicons/vue/24/outline'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { locale } = useI18n()

const fullscreenPages = ['NewHome']
const isFullscreenPage = computed(() => fullscreenPages.includes(route.name))

const isSidebarOpen = ref(false)
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

const navigateTo = (pageName) => {
  router.push({ name: pageName, params: { lang: locale.value } })
}

const handleLogout = () => {
  authStore.logout()
  router.push(`/${locale.value}/login`)
}

const switchLanguage = () => {
  const newLang = locale.value === 'zh' ? 'en' : 'zh'
  locale.value = newLang
  router.push({ path: `/${newLang}${route.path.substring(3)}` })
}
</script>

<style scoped>
/* — 折叠状态图标条 — */
.sidebar-collapsed {
  position: fixed;
  top: 0;
  right: 0;
  height: 100%;
  width: 60px;
  background: linear-gradient(
      to right,
      rgba(255, 255, 255, 0.0),  /* 左侧透明 */
      rgba(255, 255, 255, 0.6)   /* 右侧不透明 */
  );
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  z-index: 1001;
}

/* 上半部分图标组 */
.sidebar-collapsed .icon-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

/* 给按钮内的 SVG 指定尺寸和描边色 */
.sidebar-collapsed .icon-btn svg {
  width: 24px;
  height: 24px;
  stroke: currentColor;
}

/* 默认图标灰色，hover 白色 */
.sidebar-collapsed .icon-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #1c1c1c;
}
.sidebar-collapsed .icon-btn:hover {
  color: #fff;
}

/* 底部展开按钮 */
.sidebar-collapsed .hamburger {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #333;
}
.sidebar-collapsed .hamburger svg {
  width: 32px;
  height: 32px;
  stroke: currentColor;
}

/* — 展开状态侧边栏 — */
.sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 25%;
  height: 100%;
  background-color: #f4f4f4; /* 浅色模式背景色 */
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
  color: #aaaaaa;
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
  color: #333; /* 浅色模式按钮文字颜色 */
  text-align: left;
  padding: 10px 0;
  font-size: 18px;
  width: 100%;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}
.sidebar-nav button:hover {
  background: rgba(0, 0, 0, 0.1); /* 浅色模式按钮悬停颜色 */
}

/* 遮罩层 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  backdrop-filter: blur(4px);
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 1000;
}


/* 深色模式下的侧边栏适配 */
@media (prefers-color-scheme: dark) {
  .sidebar-collapsed {
    background: linear-gradient(
        to right,
        rgba(51, 51, 51, 0.0), /* 左侧透明 */
        rgba(51, 51, 51, 0.6)  /* 右侧不透明 */
    );
  }

  .sidebar {
    background-color: #222; /* 深色模式下的侧边栏背景色 */
  }

  .sidebar-nav button {
    color: #ddd; /* 深色模式下按钮文字颜色 */
  }

  .sidebar-nav button:hover {
    background: rgba(255, 255, 255, 0.2); /* 深色模式下按钮悬停颜色 */
  }

  .sidebar-collapsed .hamburger {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: #ddd;
  }


}

/* 浅色模式下的侧边栏适配 */
@media (prefers-color-scheme: light) {
  .sidebar-collapsed {
    background: linear-gradient(
        to right,
        rgba(51, 51, 51, 0.0), /* 左侧透明 */
        rgba(51, 51, 51, 0.6)  /* 右侧不透明 */
    );
  }

  .sidebar {
    background-color: #f4f4f4; /* 浅色模式下的侧边栏背景色 */
  }

  .sidebar-nav button {
    color: #333; /* 浅色模式下按钮文字颜色 */
  }

  .sidebar-nav button:hover {
    background: rgba(0, 0, 0, 0.1); /* 浅色模式下按钮悬停颜色 */
  }
}

/* 其他全局布局（保持不变） */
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
  header {
    background-color: #000;
    color: white;
  }
  .sidebar-collapsed .icon-btn {
    color: #aaa;
  }
}
main {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 100%;
  height:100%;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
}

  .force-dark-nav .sidebar-collapsed {
    background: rgba(0, 0, 0, 0.7) !important;
  }
  .force-dark-nav .sidebar-collapsed .icon-btn {
    color: white !important;
  }
  .force-dark-nav .sidebar-collapsed .icon-btn:hover {
    color: #ccc !important;
  }
  .force-dark-nav .sidebar {
    background-color: #000 !important;
  }
  .force-dark-nav .sidebar-nav button {
    color: white !important;
  }
  .force-dark-nav .sidebar-nav button:hover {
    background: rgba(255, 255, 255, 0.1) !important;
  }



</style>
