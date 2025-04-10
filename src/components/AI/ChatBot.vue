<template>
  <div>
    <!-- 中医形象按钮 -->
    <div
        class="chatbot-icon"
        @mousedown="startDrag"
        :style="{ top: position.top + 'px', left: position.left + 'px' }"
    >
      <img src="/BianQue.jpg" alt="中医形象" />
    </div>

    <!-- 初始弹出的欢迎消息 -->
    <div v-if="showWelcomeMessage" class="welcome-message">
      <div class="welcome-text">
        <p class="message-zh">欢迎来到中药学习网站！我是中医扁鹊，点击我的头像即可与我对话</p>
        <p class="message-en">Welcome to Chinese medicine learning website! I am Bian Que, click on my profile picture to talk to me</p>
      </div>
      <button class="close-btn" @click="closeWelcomeMessage">x</button>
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
              :placeholder="$t('chat.input')"
              @keyup.enter="handleSend"
          />
          <button @click="handleSend">{{ $t('chat.send') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue';
import { sendUserMessage } from '@/api/ai/chatApi.js';
import {useRoute} from "vue-router";

// 用户输入和消息存储
const userInput = ref('');
const messages = ref([]);
const isChatOpen = ref(false);
const showWelcomeMessage = ref(false); // 控制欢迎消息的显示
const route = useRoute();

// 默认语言，可以根据需求设置为 'zh' 或 'en'
const lang = route.params.lang;

// 发送消息处理
const handleSend = async () => {
  if (!userInput.value.trim()) return;

  const inputMessage = userInput.value;
  messages.value.push({ type: 'user', content: inputMessage });
  userInput.value = '';

  messages.value.push({ type: 'loading', content: lang.value === 'zh' ? '正在加载...' : 'Loading...' });
  const loadingIndex = messages.value.length - 1;

  try {
    const response = await sendUserMessage(lang, inputMessage);
    if (response.data && response.data.message) {
      messages.value[loadingIndex] = { type: 'ai', content: response.data.message };
    }
  } catch (error) {
    console.error('发送消息失败：', error);
    messages.value[loadingIndex] = { type: 'ai', content: lang.value === 'zh' ? '回复失败，请重试' : 'Failed to respond, please try again' };
  }
};

// 切换对话框显示
const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value;
  showWelcomeMessage.value = false; // 隐藏欢迎消息，开始对话
  localStorage.setItem('hasSeenWelcomeMessage', 'true'); // 记录用户已看过欢迎消息
};

// 手动关闭欢迎消息
const closeWelcomeMessage = () => {
  showWelcomeMessage.value = false;
  localStorage.setItem('hasSeenWelcomeMessage', 'true'); // 记录用户已看过欢迎消息
};

// 检查是否首次访问，显示欢迎消息
onMounted(() => {
  if (!localStorage.getItem('hasSeenWelcomeMessage')) {
    showWelcomeMessage.value = true; // 显示欢迎消息
  }
});

// 拖动功能
const position = ref({ top: window.innerHeight - 170, left: window.innerWidth - 170 });

let isDragging = false; // 用于标记是否正在拖动
// 记录按下的时间
let mouseDownTime = 0;
const clickThreshold = 200; // 设定点击的时间阈值（单位：毫秒）

// 开始拖动
const startDrag = (event) => {
  mouseDownTime = new Date().getTime(); // 记录鼠标按下的时间
  isDragging = true;
  const offsetX = event.clientX - position.value.left;
  const offsetY = event.clientY - position.value.top;

  const mouseMoveHandler = (moveEvent) => {
    if (isDragging) {
      position.value.left = moveEvent.clientX - offsetX;
      position.value.top = moveEvent.clientY - offsetY;
    }
  };

  const mouseUpHandler = () => {
    isDragging = false;
    document.removeEventListener('mousemove', mouseMoveHandler);
    document.removeEventListener('mouseup', mouseUpHandler);

    // 判断是拖动还是点击
    const mouseUpTime = new Date().getTime();
    if (mouseUpTime - mouseDownTime < clickThreshold) {
      toggleChat(); // 如果是点击操作，打开/关闭对话框
    }
  };

  document.addEventListener('mousemove', mouseMoveHandler);
  document.addEventListener('mouseup', mouseUpHandler);
};
</script>

<style scoped>
.chatbot-icon {
  position: fixed;
  bottom: 2vh;
  right: 2vw;
  cursor: pointer;
  width: clamp(80px, 10vw, 150px); /* 小屏最小 80px，大屏最大 150px */
  height: clamp(80px, 10vw, 150px);
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #4CAF50;
  z-index: 999;
  user-select: none;
  transition: all 0.3s ease;
}

.chatbot-icon:hover{
  filter: brightness(0.8);
}

.chatbot-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  -webkit-user-drag: none; /* 禁止拖动图片 */
  user-select: none; /* 禁止选中图片 */
}

.welcome-message {
  position: fixed;
  bottom: 20px;
  right: 180px;
  background-color: #4CAF50;
  color: white;
  padding: 15px 20px;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  font-size: 14px;
  z-index: 1001;
  max-width: 250px;
  word-wrap: break-word; /* 强制换行 */
}

.welcome-message::after {
  content: ''; /* 空内容 */
  position: absolute;
  top: 50%; /* 定位在消息框的垂直中部 */
  right: -10px; /* 调整尖角位置，靠近右边缘 */
  transform: translateY(-50%); /* 垂直居中 */
  width: 0;
  height: 0;
  border-left: 10px solid #4CAF50; /* 设置尖角的颜色 */
  border-top: 10px solid transparent;
  border-bottom: 10px solid transparent;
}

.welcome-text {
  text-align: center;
  line-height: 1.5; /* 提高行距 */
}

.message-zh, .message-en {
  margin: 0;
}

.close-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  background-color: transparent;
  border: none;
  color: white;
  font-size: 16px;
  cursor: pointer;
}

.chatbot-dialog {
  position: fixed;
  bottom: 20px;
  right: 180px;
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
  max-height: 100%;
}

.chat-messages {
  flex: 1;
  overflow-y: auto; /* 确保消息区域有垂直滚动条 */
  padding: 10px;
  max-height: 100%; /* 确保不会超出父容器 */
}

.chat-message {
  margin: 5px 0;
  padding: 8px;
  border-radius: 20px; /* 圆角气泡样式 */
  word-wrap: break-word; /* 强制换行 */
  max-width: 90%; /* 限制消息的最大宽度 */
  font-size: 14px;
}

.chat-message.user {
  background-color: #daf5d4;
  text-align: right;
  border-bottom-right-radius: 0;
}

.chat-message.ai {
  background-color: #f0f0f0;
  text-align: left;
  border-bottom-left-radius: 0;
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