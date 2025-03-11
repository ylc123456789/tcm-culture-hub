<template>
  <div class="chat-container">
    <div class="chat-messages">
      <div
          v-for="(msg, index) in messages"
          :key="index"
          class="chat-message"
          :class="msg.type"
      >
        <span>{{ msg.content }}</span>
      </div>
    </div>
    <div class="chat-input">
      <input
          type="text"
          v-model="userInput"
          placeholder="请输入消息..."
          @keyup.enter="handleSend"
      />
      <button @click="handleSend">发送</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { sendUserMessage } from '@/api/ai/chatApi';

// 用于存放用户输入的内容
const userInput = ref('');
// 用于存储对话消息，格式为 { type: 'user' | 'ai', content: '消息内容' }
const messages = ref([]);

// 从 authStore 中获取当前用户信息
const authStore = useAuthStore();
// 当用户已登录，用户名即 authStore.user.username；否则为空字符串
const username = computed(() => authStore.user ? authStore.user.username : '');

// 发送消息给后端，并将回复添加到消息列表中
const handleSend = async () => {
  if (!userInput.value.trim()) return;

  // 添加用户消息到对话列表
  messages.value.push({ type: 'user', content: userInput.value });

  try {
    // 将用户输入和用户名发送给后端
    const response = await sendUserMessage(username.value, userInput.value);
    // 根据后端返回的格式 { message: 'AI回复的内容' } 读取数据
    if (response.data && response.data.message) {
      messages.value.push({ type: 'ai', content: response.data.message });
    }
  } catch (error) {
    console.error('发送消息失败：', error);
  } finally {
    // 发送完毕后，清空输入框
    userInput.value = '';
  }
};
</script>

<style scoped>
.chat-container {
  border: 1px solid #ccc;
  padding: 10px;
  width: 350px;
  margin: 20px;
  background-color: #fff; /* 白色背景 */
  color: #000;           /* 黑色文字 */
}
.chat-messages {
  max-height: 200px;
  overflow-y: auto;
  margin-bottom: 10px;
}
.chat-message {
  margin: 5px 0;
  padding: 8px;
  border-radius: 5px;
  color: #000; /* 确保文字颜色为黑色 */
}
.chat-message.user {
  background-color: #daf5d4;
  text-align: right;
}
.chat-message.ai {
  background-color: #f0f0f0;
  text-align: left;
}
.chat-input {
  display: flex;
}
.chat-input input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff; /* 白色背景 */
  color: #000;           /* 黑色文字 */
}
.chat-input button {
  margin-left: 5px;
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  background-color: #007bff;
  color: #fff;           /* 按钮文字保持白色 */
  cursor: pointer;
}
</style>
