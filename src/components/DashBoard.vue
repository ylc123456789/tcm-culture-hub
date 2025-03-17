<template>
  <div>
    <h2>{{ $t('dashboard.welcome') }}</h2>
    <p>
      ID: {{ authStore.user?.id || 'Loading...' }} |
      Username: {{ authStore.user?.username || 'Loading...' }}
    </p>

    <!-- 新增：显示并编辑身高、体重、年龄 -->
    <div>
      <p>
        {{ $t('dashboard.height') }}
        <input v-model="height" type="number" placeholder="请输入身高" />
      </p>
      <p>
        {{ $t('dashboard.weight') }}
        <input v-model="weight" type="number" placeholder="请输入体重" />
      </p>
      <p>
        {{ $t('dashboard.age') }}
        <input v-model="age" type="number" placeholder="请输入年龄" />
      </p>
      <button @click="handleUpdate">{{ $t('dashboard.update') }}</button>
    </div>

    <button @click="handleLogout">{{ $t('dashboard.logout') }}</button>
    <!-- 引用 AI 对话组件 -->
    <ChatComponent />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import ChatComponent from '@/components/ChatComponent.vue';
import { updateUserInfo } from '@/api/auth/auth.js';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// 定义响应式变量用于编辑身高、体重和年龄
const height = ref('');
const weight = ref('');
const age = ref('');

onMounted(async () => {
  await authStore.fetchUserInfo(); // 加载用户信息
  // 加载后将用户数据赋值给输入框（注意确保后端返回的数据中包含 height、weight、age）
  if (authStore.user) {
    height.value = authStore.user.height || '';
    weight.value = authStore.user.weight || '';
    age.value = authStore.user.age || '';
  }
});

const handleUpdate = async () => {
  try {
    // 构造更新数据，确保转换为数字类型
    const updatedData = {
      height: Number(height.value),
      weight: Number(weight.value),
      age: Number(age.value)
    };
    const response = await updateUserInfo(updatedData, authStore.token);
    // 假设返回格式为 { code: 0, data: user, message: '...' }
    authStore.updateUserInfo(response.data.data);
    alert('Profile updated successfully!');
  } catch (error) {
    console.error(error);
    alert('Failed to update profile');
  }
};

const handleLogout = () => {
  authStore.logout();
  router.push(`/${route.params.lang}/login`);
};
</script>

