<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import HelloWorld from './components/HelloWorld.vue';
import TheWelcome from './components/TheWelcome.vue';
import Map from './components/Map.vue';  // 引入 Map 组件

// 用来保存后端返回的数据
const message = ref('');

// 在组件挂载时发送请求
onMounted(() => {
  axios.get('/api/data')  // 假设后端接口为 /api/data
      .then(response => {
        message.value = response.data.message;  // 获取数据并赋值
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        message.value = 'Error loading data';  // 如果请求失败，显示错误信息
      });
});
</script>

<template>
  <header>
    <img alt="Vue logo" class="logo" src="./assets/logo.svg" width="125" height="125" />
    <div class="wrapper">
      <HelloWorld msg="You did it!" />
    </div>
  </header>

  <main>
    <TheWelcome />
    <!-- 显示从后端获取的消息 -->
    <div v-if="message">{{ message }}</div>
    <div v-else>Loading...</div>

    <!-- 引用地图组件 -->
    <Map />
  </main>
</template>






