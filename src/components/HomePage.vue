<!-- HomePage.vue -->
<template>
  <div>
    <HelloWorld msg="你做到了！" />
    <TheWelcome />
    <div v-if="message">{{ message }}</div>
    <div v-else>加载中...</div>
    <Map />
    <router-link to="/new-page">
      <button>去新页面</button>
    </router-link>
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
