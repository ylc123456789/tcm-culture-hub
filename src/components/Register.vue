<template>
  <div class="register-container">
    <div class="register-box">
      <h2>{{ $t('auth.register') }}</h2>
      <form @submit.prevent="handleRegister">
        <input v-model="username" type="text" :placeholder="$t('auth.username')" required />
        <input v-model="password" type="password" :placeholder="$t('auth.password')" required />
        <input v-model="confirmPassword" type="password" :placeholder="$t('auth.confirmPassword')" required />
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <button type="submit">{{ $t('auth.register') }}</button>
      </form>
      <p>
        {{ $t('auth.haveAccount') }}
        <router-link :to="`/${$route.params.lang}/login`">{{ $t('auth.login') }}</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { useI18n } from 'vue-i18n';

const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const errorMessage = ref('');
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const { t } = useI18n();

const handleRegister = async () => {
  if (password.value !== confirmPassword.value) {
    errorMessage.value = t('auth.passwordMismatch');
    return;
  }

  errorMessage.value = ''; // 清除错误信息
  await authStore.registerUser(username.value, password.value);
  router.push(`/${route.params.lang}/login`);
};
</script>

<style scoped>
/* 页面布局 */
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: var(--color-background);
}

/* 注册框 */
.register-box {
  background: var(--color-background-soft);
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px var(--color-border);
  text-align: center;
  width: 320px;
}

/* 标题 */
h2 {
  margin-bottom: 20px;
  color: var(--color-heading);
}

/* 输入框样式 */
input {
  width: 100%;
  padding: 12px;
  margin: 10px 0;
  border: 1px solid var(--color-border);
  border-radius: 5px;
  font-size: 16px;
  background: var(--color-background-mute);
  color: var(--color-text);
  transition: border-color 0.3s;
}

/* 输入框聚焦效果 */
input:focus {
  border-color: var(--vt-c-indigo);
  outline: none;
}

/* 错误信息 */
.error {
  color: red;
  font-size: 14px;
  margin-bottom: 10px;
}

/* 按钮样式 */
button {
  width: 100%;
  padding: 12px;
  background: var(--vt-c-indigo);
  color: var(--vt-c-white);
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background 0.3s;
}

/* 按钮悬停 */
button:hover {
  background: #1f2a38;
}

/* 额外信息 */
p {
  margin-top: 15px;
  font-size: 14px;
  color: var(--color-text);
}

/* 路由链接 */
a {
  color: var(--vt-c-indigo);
  text-decoration: none;
  font-weight: bold;
}

a:hover {
  text-decoration: underline;
}
</style>
