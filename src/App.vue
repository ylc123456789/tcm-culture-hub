<template>
  <header>
    <div class="navbar">
      <img alt="Vue logo" class="logo" src="./assets/logo.svg" width="100" height="100" />
      <h1>SmartSanitation</h1>
      <nav>
        <button @click="navigateTo('Home')">首页</button>
        <button @click="navigateTo('NewPage')">新页面</button>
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

// 使用 Vue Router 来控制页面导航
const router = useRouter();

const navigateTo = (pageName) => {
  router.push({ name: pageName }); // 使用 push 方法跳转到指定的路由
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
  justify-content: space-between; /* 让内容水平排列 */
  width: 100%; /* 让 header 占满整个宽度 */
  height: 60px; /* 固定高度 */
  position: fixed; /* 固定在顶部 */
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

/* 让页面内容正常显示，不被 header 挡住 */
main {
  padding: 80px 20px; /* 上方留出 header 高度的空间，避免被遮挡 */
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






