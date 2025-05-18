<template>
  <div class="login-page">
    <!-- 左侧 Hero 区 -->
    <section class="hero-container">
      <picture>
        <source media="(prefers-color-scheme: light)" srcset="/hero-static-light.jpg" />
        <img src="/hero-static.png" alt="静态封面" class="hero-image" />
      </picture>
      <div class="hero-overlay">
        <h1 class="hero-title">{{ $t('homePage.welcome') }}</h1>
        <p class="hero-subtitle">{{ $t('homePage.tagLine') }}</p>
      </div>
    </section>

    <!-- 右侧登录表单 -->
    <div class="login-container">
      <div class="login-box">
        <h2>{{ $t('auth.login') }}</h2>
        <form @submit.prevent="handleLogin">
          <input
              v-model="username"
              type="text"
              :placeholder="$t('auth.username')"
              required
          />
          <input
              v-model="password"
              type="password"
              :placeholder="$t('auth.password')"
              required
          />
          <button type="submit">{{ $t('auth.login') }}</button>
        </form>
        <p>
          {{ $t('auth.noAccount') }}
          <router-link :to="`/${$route.params.lang}/register`">
            {{ $t('auth.register') }}
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const username = ref('');
const password = ref('');
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const handleLogin = async () => {
  await authStore.loginUser(username.value, password.value);
  if (authStore.token) {
    await authStore.fetchUserInfo();
    router.push(`/${route.params.lang}/personal`);
  }
};
</script>

<style scoped>
.login-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* Hero 区 */
.hero-container {
  position: relative;
  flex: 1.2;
  min-width: 0;
  overflow: hidden;
}
.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(0);
  animation: blurBg 3s ease-in-out forwards;
}
.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 5%;
  opacity: 0;
  animation: overlayFadeIn 3s ease-in-out forwards;
}
.hero-title {
  font-family: inherit;
  font-size: 3.5rem;
  color: #fff;
  margin: 0 0 1rem;
}
.hero-subtitle {
  font-family: inherit;
  font-size: 1.5rem;
  color: #f0f0f0;
}

/* 登录表单区 */
.login-container {
  flex: 0.8;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background);
}
.login-box {
  width: 100%;
  max-width: 360px;
  background: var(--color-background-soft);
  backdrop-filter: blur(4px);
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  text-align: center;
}

/* 表单元素 */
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
input:focus {
  border-color: var(--vt-c-indigo);
  outline: none;
}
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
  transition: background 0.3s, transform 0.2s, box-shadow 0.2s;
}
button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  background: #1f2a38;
}
p {
  margin-top: 15px;
  font-size: 14px;
  color: var(--color-text);
}
a {
  color: var(--vt-c-indigo);
  text-decoration: none;
  font-weight: bold;
}
a:hover {
  text-decoration: underline;
}

/* 动画关键帧 */
@keyframes blurBg {
  from { filter: blur(0); }
  to { filter: blur(8px); }
}
@keyframes overlayFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 深色模式 */
@media (prefers-color-scheme: dark) {
  .login-box {
    background: rgba(32, 32, 32, 0.8);
  }
  input {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
    color: #eee;
  }
  button {
    background: #57606f;
    color: #fff;
  }
  button:hover {
    background: #4a535f;
  }
  p, h2 {
    color: #f0f0f0;
  }
}

/* 小屏幕适配 */
@media (max-width: 768px) {
  .login-page { flex-direction: column; }
  .hero-container { flex: none; height: 40vh; }
  .login-container { flex: none; height: 60vh; }
}
</style>
