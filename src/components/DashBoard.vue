<template>
  <div>
    <h2>{{ $t('dashboard.welcome') }}</h2>
    <p>ID: {{ authStore.user?.id || 'Loading...' }} | Username: {{ authStore.user?.username || 'Loading...' }}</p>
    <button @click="handleLogout">{{ $t('dashboard.logout') }}</button>
    <!-- 在此引用 AI 对话组件 -->
    <ChatComponent />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import ChatComponent from '@/components/ChatComponent.vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

onMounted(() => {
  authStore.fetchUserInfo(); // 加载用户信息
});

const handleLogout = () => {
  authStore.logout();
  router.push(`/${route.params.lang}/login`);
};
</script>


