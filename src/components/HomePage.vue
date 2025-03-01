<template>
  <div class="container">
    <div class="map-container">
      <h2 class="map-title">地图区域</h2>
      <Map />
    </div>
    <div class="content-container">
      <HelloWorld msg="你做到了！" />
      <TheWelcome />
      <div v-if="message">{{ message }}</div>
      <div v-else>加载中...</div>
      <router-link to="/new-page">
        <button>去新页面</button>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import HelloWorld from './HelloWorld.vue';
import TheWelcome from './TheWelcome.vue';
import Map from './Map.vue';

// 用来保存后端返回的数据
const message = ref('');

// 在组件挂载时发送请求
onMounted(() => {
  axios.get('/api/data')
      .then(response => {
        message.value = response.data.message;
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        message.value = 'Error loading data';
      });
});
</script>

<style scoped>
.container {
  display: flex;
  width: 100%;
  height: 100vh;
}

.map-container {
  flex: 2;
  height: 100%;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;

}
</style>

