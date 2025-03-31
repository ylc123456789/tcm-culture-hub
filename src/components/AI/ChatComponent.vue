<template>
  <div class="chat-container">
    <h1>{{ $t('chat.title') }}</h1>

    <!-- 输入框和发送按钮 -->
    <div class="chat-input">
      <input
          type="text"
          v-model="userInput"
          :placeholder="$t('chat.input')"
          @keyup.enter="handleSend"
      />
      <button @click="handleSend">{{$t('chat.send')}}</button>
    </div>

    <!-- 聊天记录显示 -->
    <div class="chat-messages">
      <div v-for="(msg, index) in messages" :key="index" class="chat-message">
        <div v-if="msg.type === 'user'" class="user-message">{{ msg.content }}</div>
        <div v-if="msg.type === 'ai'" class="assistant-message">{{ msg.content }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { sendUserMessage } from '@/api/ai/chatApi.js';

// 用于存放用户输入的内容
const userInput = ref('');
// 用于存储对话消息，格式为 { type: 'user' | 'ai' | 'loading', content: '消息内容' }
const messages = ref([]);

// 默认语言，可以根据需求设置为 'zh' 或 'en'
const lang = ref('zh');

// 发送消息给后端，并将回复添加到消息列表中
const handleSend = async () => {
  if (!userInput.value.trim()) return;

  // 保存当前用户输入的内容
  const inputMessage = userInput.value;

  // 添加用户消息到对话列表
  messages.value.push({ type: 'user', content: inputMessage });

  // 立即清空输入框
  userInput.value = '';

  // 添加一个"正在加载"的占位消息，并记录它在数组中的位置
  messages.value.push({ type: 'loading', content: '正在加载...' });
  const loadingIndex = messages.value.length - 1;

  try {
    // 将用户输入和语言发送给后端
    const response = await sendUserMessage(lang.value, inputMessage);
    // 根据后端返回的格式 { message: 'AI回复的内容' } 更新加载消息为实际回复
    if (response.data && response.data.message) {
      messages.value[loadingIndex] = { type: 'ai', content: response.data.message };
    }
  } catch (error) {
    console.error('发送消息失败：', error);
    // 若出现错误，则将加载消息更新为错误提示
    messages.value[loadingIndex] = { type: 'ai', content: '回复失败，请重试' };
  }
};
</script>

<style scoped>
.chat-container {
  padding: 20px;
  width: 400px;
  margin: 0 auto;
  border: 1px solid #ccc;
  border-radius: 10px;
  background-color: #f9f9f9;
  height: 500px; /* 设置固定的高度 */
}

/* 将 chat.title（即 h1）设置为绿色 */
.chat-container h1 {
  color: green;
}

.chat-input {
  display: flex;
  margin-bottom: 15px;
}

.chat-input input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.chat-input button {
  padding: 8px 12px;
  border: 1px solid #ccc;
  background-color: #4CAF50;
  color: white;
  border-radius: 5px;
  cursor: pointer;
}

.chat-messages {
  max-height: 400px; /* 设置聊天框最大高度 */
  overflow-y: auto; /* 当消息内容超出时显示滚动条 */
  padding-right: 5px; /* 防止滚动条覆盖文本 */
}

.chat-message {
  margin-bottom: 10px;
}

.user-message {
  text-align: right;
  background-color: #daf5d4;
  padding: 8px;
  border-radius: 5px;
  word-wrap: break-word; /* 强制换行 */
  max-width: 90%; /* 限制消息宽度，避免太宽 */
}

.assistant-message {
  text-align: left;
  background-color: #f0f0f0;
  padding: 8px;
  border-radius: 5px;
  word-wrap: break-word; /* 强制换行 */
  max-width: 90%; /* 限制消息宽度，避免太宽 */
}
</style>