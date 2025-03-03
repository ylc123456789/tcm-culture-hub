<template>
  <div class="login-container">
    <div class="login-box">
      <h2>登录</h2>
      <form @submit.prevent="handleLogin">
        <input v-model="username" type="text" placeholder="用户名" required />
        <input v-model="password" type="password" placeholder="密码" required />
        <button type="submit">登录</button>
      </form>
      <p>没有账号？<router-link to="/register">注册</router-link></p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const username = ref('');
const password = ref('');
const authStore = useAuthStore();
const router = useRouter();

const handleLogin = async () => {
  await authStore.loginUser(username.value, password.value);
  if (authStore.token) {
    router.push('/dashboard'); // 登录成功后跳转
  }
};
</script>

<style scoped>
/* 登录页面居中 */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: var(--color-background);
}

/* 登录框 */
.login-box {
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

/* 输入框聚焦样式 */
input:focus {
  border-color: var(--vt-c-indigo);
  outline: none;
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

/* 按钮悬停样式 */
button:hover {
  background: #1f2a38;
}

/* 注册链接 */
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
