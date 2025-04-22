<template>
  <div class="personal-page">
    <h2>{{ $t('personal.welcome', { username: authStore.user.username }) }}</h2>

    <!-- 头像展示和上传 -->
    <div class="avatar-section card">
      <img
          v-if="avatarPreview"
          :src="avatarPreview"
          alt="User Avatar"
          class="avatar-img"
      />
      <p v-else class="no-avatar">{{ $t('personal.noAvatar') }}</p>
      <div class="upload-section">
        <!-- 自定义文件选择按钮，只做预览 -->
        <label class="file-btn">
          {{ $t('personal.selectFile') }}
          <input
              type="file"
              accept="image/*"
              @change="onFileChange"
              hidden
          />
        </label>
        <button
            class="btn"
            :disabled="!selectedFile"
            @click="handleAvatarUpload"
        >
          {{ $t('personal.uploadAvatar') }}
        </button>
      </div>
    </div>

    <!-- 身高、体重、年龄编辑区域 -->
    <div class="info-section card">
      <p>
        <strong>{{ $t('personal.username') }}:</strong>
        <span class="readonly-field">{{ authStore.user.username }}</span>
      </p>
      <p>
        <strong>{{ $t('personal.userId') }}:</strong>
        <span class="readonly-field">{{ authStore.user.id }}</span>
      </p>
      <p>
        <strong>{{ $t('personal.role') }}:</strong>
        <span class="readonly-field">{{ authStore.user.role }}</span>
      </p>
      <div class="field-group">
        <label>
          {{ $t('personal.height') }}
          <input
              v-model="height"
              type="number"
              :placeholder="$t('personal.height')"
          />
        </label>
        <label>
          {{ $t('personal.weight') }}
          <input
              v-model="weight"
              type="number"
              :placeholder="$t('personal.weight')"
          />
        </label>
        <label>
          {{ $t('personal.age') }}
          <input
              v-model="age"
              type="number"
              :placeholder="$t('personal.age')"
          />
        </label>
      </div>

      <button class="btn" @click="handleUpdate">
        {{ $t('personal.update') }}
      </button>
    </div>

    <button class="btn logout-btn" @click="handleLogout">
      {{ $t('personal.logout') }}
    </button>

    <!-- AI 对话组件 -->
    <ChatBot></ChatBot>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import ChatComponent from '@/components/AI/ChatComponent.vue';
import { updateUserInfo, uploadAvatar } from '@/api/auth/auth.js';
import { getAvatar } from '@/api/admin/userManagement.js';
import ChatBot from "@/components/AI/ChatBot.vue";

const { t } = useI18n();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const selectedFile = ref(null);
const avatarPreview = ref('');

const height = ref('');
const weight = ref('');
const age = ref('');

onMounted(async () => {
  await authStore.fetchUserInfo();
  const avatarUrl = await getAvatar(authStore.token);
  if (avatarUrl) {
    avatarPreview.value = avatarUrl;
    authStore.user.avatar = avatarUrl;
  }
  height.value = authStore.user.height || '';
  weight.value = authStore.user.weight || '';
  age.value = authStore.user.age || '';
});

// 只做预览，不上传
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

// 点击按钮时才上传
const handleAvatarUpload = async () => {
  if (!selectedFile.value) return;
  try {
    await uploadAvatar(selectedFile.value, authStore.token);
    await authStore.fetchUserInfo();
    alert(t('personal.uploadSuccess'));
    selectedFile.value = null;
  } catch {
    alert(t('personal.uploadFail'));
  }
};

const handleUpdate = async () => {
  try {
    const updatedData = {
      height: Number(height.value),
      weight: Number(weight.value),
      age: Number(age.value),
    };
    const res = await updateUserInfo(updatedData, authStore.token);
    authStore.updateUserInfo(res.data.data);
    alert(t('personal.updateSuccess'));
  } catch {
    alert(t('personal.updateFail'));
  }
};

const handleLogout = () => {
  authStore.logout();
  router.push(`/${route.params.lang}/login`);
};
</script>

<style scoped>
/* 主题变量：浅色模式默认，深色模式覆盖 */
.personal-page {
  --bg: #ffffff;
  --text: #333333;
  --card-bg: #f9f9f9;
  --border: #e0e0e0;
  --btn-bg: #4caf50;
  --btn-text: #ffffff;

  background-color: var(--bg);
  color: var(--text);
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  min-height: 100vh;
}
@media (prefers-color-scheme: dark) {
  .personal-page {
    --bg: #121212;
    --text: #e0e0e0;
    --card-bg: #1e1e1e;
    --border: #333333;
    --btn-bg: #4caf50;
    --btn-text: #ffffff;
  }
}

.card {
  background-color: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

h2 {
  margin-bottom: 1.5rem;
  font-size: 1.75rem;
  text-align: center;
}

.avatar-section {
  text-align: center;
}
.avatar-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.75rem;
}
.no-avatar {
  margin-bottom: 0.75rem;
  color: var(--border);
}

.upload-section {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
}

.file-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  background-color: var(--btn-bg);
  color: var(--btn-text);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.95rem;
}
.file-btn:hover {
  opacity: 0.9;
}

.info-section p {
  margin: 0.5rem 0;
  line-height: 1.4;
}
.readonly-field {
  font-weight: 500;
}
.field-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 1rem 0;
}
.field-group label {
  display: flex;
  flex-direction: column;
  font-size: 0.95rem;
}
.field-group input {
  margin-top: 0.25rem;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background-color: var(--bg);
  color: var(--text);
  width: 120px;
}

.btn {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  background-color: var(--btn-bg);
  color: var(--btn-text);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  margin-top: 0.5rem;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn:hover:not(:disabled) {
  opacity: 0.9;
}

.logout-btn {
  display: block;
  margin: 0 auto 2rem;
  background: transparent;
  color: var(--btn-bg);
  border: 1px solid var(--btn-bg);
}
.logout-btn:hover {
  background-color: var(--btn-bg);
  color: var(--btn-text);
}
</style>

