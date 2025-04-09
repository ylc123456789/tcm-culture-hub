<template>
  <div class="personal-page">
    <h2>{{ $t('personal.welcome') }}</h2>

    <!-- 头像展示和上传 -->
    <div class="avatar-section">
      <img
          v-if="avatarPreview"
          :src="avatarPreview"
          alt="User Avatar"
          class="avatar-img"
      />
      <p v-else>{{ $t('personal.noAvatar') }}</p>
      <div class="upload-section">
        <input
            type="file"
            accept="image/*"
            @change="onFileChange"
        />
        <button
            :disabled="!selectedFile"
            @click="handleAvatarUpload"
        >
          {{ $t('personal.uploadAvatar') }}
        </button>
      </div>
    </div>

    <!-- 身高、体重、年龄编辑区域 -->
    <div class="info-section">
      <!-- 只读的用户名和用户 ID -->
      <p>
        {{ $t('personal.username') }}:
        <span class="readonly-field">{{ authStore.user.username }}</span>
      </p>
      <p>
        {{ $t('personal.userId') }}:
        <span class="readonly-field">{{ authStore.user.id }}</span>
      </p>
      <p>
        {{ $t('personal.role') }}:
        <span class="readonly-field">{{ authStore.user.role }}</span>
      </p>
      <p>
        {{ $t('personal.height') }}
        <input v-model="height" type="number" :placeholder="$t('personal.height')" />
      </p>
      <p>
        {{ $t('personal.weight') }}
        <input v-model="weight" type="number" :placeholder="$t('personal.weight')" />
      </p>
      <p>
        {{ $t('personal.age') }}
        <input v-model="age" type="number" :placeholder="$t('personal.age')" />
      </p>

      <button @click="handleUpdate">
        {{ $t('personal.update') }}
      </button>
    </div>

    <button @click="handleLogout">
      {{ $t('personal.logout') }}
    </button>

    <!-- AI 对话组件 -->
    <ChatComponent />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import ChatComponent from '@/components/AI/ChatComponent.vue';
import { updateUserInfo , uploadAvatar } from '@/api/auth/auth.js';
import { getAvatar } from '@/api/admin/userManagement.js';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// 头像上传相关
const selectedFile = ref(null);
const avatarPreview = ref('');

// 身高/体重/年龄相关
const height = ref('');
const weight = ref('');
const age = ref('');

onMounted(async () => {
  await authStore.fetchUserInfo();
  // **新**：再调用后端专门的 getAvatar 接口，确保拿到最新头像 URL
  const avatarUrl = await getAvatar(authStore.token);
  if (avatarUrl) {
    avatarPreview.value = avatarUrl;
    // 可选：同步到全局 store，方便其它页面使用
    authStore.user.avatar = avatarUrl;
  }
  // 初始化身高、体重、年龄
  if (authStore.user) {
    height.value = authStore.user.height || '';
    weight.value = authStore.user.weight || '';
    age.value = authStore.user.age || '';
  }
});

// 处理文件选择，生成预览
const onFileChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  selectedFile.value = file;
  const reader = new FileReader();
  reader.onload = () => {
    avatarPreview.value = reader.result;
  };
  reader.readAsDataURL(file);
};

// 上传头像
const handleAvatarUpload = async () => {
  if (!selectedFile.value) return;
  try {
    await uploadAvatar(selectedFile.value, authStore.token);
    // 上传成功后重新拉取用户信息
    await authStore.fetchUserInfo();
    alert('头像上传成功！');
    selectedFile.value = null;
  } catch (err) {
    console.error(err);
    alert('头像上传失败，请重试');
  }
};

// 更新身高、体重、年龄
const handleUpdate = async () => {
  try {
    const updatedData = {
      height: Number(height.value),
      weight: Number(weight.value),
      age: Number(age.value)
    };
    const response = await updateUserInfo(updatedData, authStore.token);
    authStore.updateUserInfo(response.data.data);
    alert('Profile updated successfully!');
  } catch (error) {
    console.error(error);
    alert('Failed to update profile');
  }
};

// 登出
const handleLogout = () => {
  authStore.logout();
  router.push(`/${route.params.lang}/login`);
};
</script>

<style scoped>
.personal-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 1rem;
}
.avatar-section {
  margin-bottom: 1.5rem;
  text-align: center;
}
.avatar-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.5rem;
}
.upload-section input[type="file"] {
  margin-right: 0.5rem;
}
.info-section p {
  margin: 0.5rem 0;
}
.info-section input {
  margin-left: 0.5rem;
  width: 100px;
}
button {
  margin-top: 1rem;
}
</style>
