<template>
  <div>
    <!-- 中医形象按钮 -->
    <div class="chatbot-icon" @click="toggleChat">
      <img src="/public/BianQue.jpg" alt="中医形象" />
    </div>

    <!-- 对话框 -->
    <div v-if="isChatOpen" class="chatbot-dialog">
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
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { sendUserMessage } from '@/api/ai/chatApi';

// 用户输入和消息存储
const userInput = ref('');
const messages = ref([]);
const isChatOpen = ref(false);

// 获取当前用户名
const authStore = useAuthStore();
const username = computed(() => authStore.user ? authStore.user.username : '');

// 发送消息处理
const handleSend = async () => {
  if (!userInput.value.trim()) return;

  const inputMessage = userInput.value;
  messages.value.push({ type: 'user', content: inputMessage });
  userInput.value = '';

  messages.value.push({ type: 'loading', content: '正在加载...' });
  const loadingIndex = messages.value.length - 1;

  try {
    const response = await sendUserMessage(username.value, inputMessage);
    if (response.data && response.data.message) {
      messages.value[loadingIndex] = { type: 'ai', content: response.data.message };
    }
  } catch (error) {
    console.error('发送消息失败：', error);
    messages.value[loadingIndex] = { type: 'ai', content: '回复失败，请重试' };
  }
};

// 切换对话框显示
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value;
};
</script>

<style scoped>
.chatbot-icon {
  position: fixed;
  bottom: 20px;
  right: 20px;
  cursor: pointer;
  width: 150px;
  height: 150px;
  border-radius: 50%; /* 保证图标是圆形 */
  overflow: hidden; /* 确保图标内的内容不超出边界 */
  border: 2px solid #4CAF50; /* 添加圆形轮廓 */
}

.chatbot-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.chatbot-dialog {
  position: fixed;
  bottom: 20px; /* 保证对话框位于图标上方 */
  right: 180px; /* 使对话框位于中医图标的左边，调整为图标宽度+边距 */
  width: 350px;
  height: 400px;
  border: 1px solid #ccc;
  background-color: #fff;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.chat-message {
  margin: 5px 0;
  padding: 8px;
  border-radius: 5px;
}

.chat-message.user {
  background-color: #daf5d4;
  text-align: right;
}

.chat-message.ai {
  background-color: #f0f0f0;
  text-align: left;
}

.chat-message.loading {
  background-color: #f0f0f0;
  text-align: left;
  font-style: italic;
  color: #555;
}

.chat-input {
  display: flex;
  padding: 10px;
  background-color: #f9f9f9;
  border-top: 1px solid #ccc;
}

.chat-input input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.chat-input button {
  margin-left: 5px;
  padding: 8px 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>