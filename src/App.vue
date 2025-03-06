<template>
  <header>
    <div class="navbar">
      <img alt="Vue logo" class="logo" src="./assets/logo.svg" width="100" height="100" />
      <h1>中药教育平台</h1>
      <nav>
        <button @click="navigateTo('Home')">首页</button>
        <button @click="navigateTo('NewPage')">新页面</button>
        <button @click="navigateTo('PrescriptionList')">药方百科</button>
        <button @click="navigateTo('HerbList')">药材百科</button>
        <button @click="navigateTo('GamePage')">小游戏</button> <!-- 新增按钮 -->

        <!-- 未登录时显示 登录 和 注册 按钮 -->
        <button v-if="!authStore.token" @click="navigateTo('Login')">登录</button>
        <button v-if="!authStore.token" @click="navigateTo('Register')">注册</button>

        <!-- 已登录时显示 Dashboard 和 退出 按钮 -->
        <button v-if="authStore.token" @click="navigateTo('Dashboard')">管理系统</button>
        <button v-if="authStore.token" @click="handleLogout">退出</button>
      </nav>
    </div>
  </header>

  <main>
    <!-- 路由视图，用来展示当前路由对应的组件 -->
    <router-view></router-view>
  </main>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const authStore = useAuthStore();

const navigateTo = (pageName) => {
  router.push({ name: pageName });
};

// 退出登录
const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
/* 确保 header 只是一个顶部导航栏 */
header {
  background-color: #2a2f2a;
  padding: 15px;
  color: white;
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

/* 让页面内容正常显示，不被 header 挡住 */
main {
  padding: 80px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}

/* 调整导航栏内的布局 */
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







