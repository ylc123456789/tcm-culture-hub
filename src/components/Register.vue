<template>
  <div class="register-page">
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

    <!-- 右侧注册表单 -->
    <div class="register-container">
      <div class="register-box">
        <h2>{{ $t('auth.register') }}</h2>
        <form @submit.prevent="handleRegister">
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
          <!-- 密码强度指示 -->
          <div class="strength-meter">
            <div
                class="strength-bar"
                :style="{
                width: strengthScore + '%',
                backgroundColor: strengthColor
              }"
            ></div>
          </div>

          <input
              v-model="confirmPassword"
              type="password"
              :placeholder="$t('auth.confirmPassword')"
              required
          />

          <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
          <button type="submit">{{ $t('auth.register') }}</button>
        </form>
        <p>
          {{ $t('auth.haveAccount') }}
          <router-link :to="`/${$route.params.lang}/login`">
            {{ $t('auth.login') }}
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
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

// 密码强度计算
const strengthScore = computed(() => {
  let score = 0;
  const pwd = password.value;
  if (pwd.length >= 8) score += 25;
  if (/[A-Z]/.test(pwd)) score += 20;
  if (/[a-z]/.test(pwd)) score += 20;
  if (/[0-9]/.test(pwd)) score += 20;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 15;
  return Math.min(score, 100);
});
const strengthColor = computed(() => {
  const s = strengthScore.value;
  if (s < 40) return '#e03e2d';
  if (s < 70) return '#f5a623';
  return '#4CAF50';
});

const handleRegister = async () => {
  if (password.value !== confirmPassword.value) {
    errorMessage.value = t('auth.passwordMismatch');
    return;
  }
  errorMessage.value = '';
  await authStore.registerUser(username.value, password.value);
  router.push(`/${route.params.lang}/login`);
};
</script>

<style scoped>
.register-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧 Hero 区 */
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
  display: block;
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

/* 右侧注册表单 */
.register-container {
  flex: 0.8;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background);
}
.register-box {
  width: 100%;
  max-width: 360px;
  background: var(--color-background-soft);
  backdrop-filter: blur(4px);
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  text-align: center;
}

/* 密码强度指示 */
.strength-meter {
  height: 6px;
  background: var(--color-background-mute);
  border-radius: 3px;
  overflow: hidden;
  margin: 4px 0 12px;
}
.strength-bar {
  height: 100%;
  width: 0;
  transition: width 0.3s, background-color 0.3s;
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
.error {
  color: #e03e2d;
  font-size: 14px;
  margin-bottom: 10px;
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

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .register-box {
    background: rgba(32, 32, 32, 0.8);
  }
  input {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
    color: #eee;
  }
  .error {
    color: #f28b82;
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
  .register-page { flex-direction: column; }
  .hero-container { flex: none; height: 40vh; }
  .register-container { flex: none; height: 60vh; }
}
</style>
