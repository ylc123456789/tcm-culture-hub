<template>
  <div>
    <h2>欢迎来到管理系统</h2>
    <p>{{ authStore.user }}</p>
    <button @click="handleLogout">退出登录</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { onMounted } from 'vue';

const authStore = useAuthStore();
const router = useRouter();

onMounted(() => {
  authStore.fetchProfile(); // 加载用户信息
});

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>
