<template>
  <div>
    <h2>{{ $t('dashboard.welcome') }}</h2>
    <p>{{ authStore.user }}</p>
    <button @click="handleLogout">{{ $t('dashboard.logout') }}</button>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { onMounted } from 'vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

onMounted(() => {
  authStore.fetchProfile(); // 加载用户信息
});

const handleLogout = () => {
  authStore.logout();
  router.push(`/${route.params.lang}/login`);
};
</script>

