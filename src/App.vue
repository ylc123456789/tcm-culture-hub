<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import HelloWorld from './components/HelloWorld.vue';
import TheWelcome from './components/TheWelcome.vue';
import Map from './components/Map.vue';  // 引入 Map 组件

// 用来保存后端返回的数据
const message = ref('');

// 初始化 map 实例
const map = ref(null);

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

  // 初始化地图
  map.value = L.map('map').setView([51.505, -0.09], 13);

  // 添加瓦片图层
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map.value);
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

    <!-- 引用地图组件，并将 map 实例传递给 Map 组件 -->
    <Map :map="map" />
  </main>
</template>

<style scoped>
#map {
  width: 100%;
  height: 500px;
  background-color: #e0e0e0;
}
</style>