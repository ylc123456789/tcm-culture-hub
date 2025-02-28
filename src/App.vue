<template>
  <header>
    <img alt="Vue logo" class="logo" src="./assets/logo.svg" width="125" height="125" />
    <div class="wrapper">
      <h1>SmartSanitation</h1>
    </div>
  </header>

  <main>
    <!-- 路由视图，用来展示当前路由对应的组件 -->
    <router-view></router-view>

    <!-- 切换按钮 -->
    <div>
      <button @click="navigateTo('Home')">显示首页</button>
      <button @click="navigateTo('NewPage')">显示新页面</button>
    </div>
  </main>
</template>

<script setup>
// 导入 Vue Router 的 useRouter 来控制路由跳转
import { useRouter } from 'vue-router';

// 使用 Vue Router 来控制页面导航
const router = useRouter();

const navigateTo = (pageName) => {
  router.push({ name: pageName });  // 使用 push 方法跳转到指定的路由
};
</script>

<style scoped>
header {
  padding: 20px;

  text-align: center;
  color: white;
  font-size: 24px;
}

main {
  padding: 20px;
}

button {
  margin-top: 10px;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}
</style>







