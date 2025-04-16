<template>
  <div class="image-herb-quiz">
    <!-- 返回按钮保持原样，放在页面左上角 -->
    <button class="back-button" @click="goBack">{{ $t('quiz.backToMenu') }}</button>

    <!-- 新增一个容器，用于居中主要内容 -->
    <div class="quiz-main">
      <!-- 未开始状态 -->
      <div v-if="quizState === 'notStarted'" class="start-screen">
        <button @click="startQuiz">{{ $t('quiz.startQuiz') }}</button>
      </div>
      <!-- 答题进行中 -->
      <div v-else-if="quizState === 'inProgress'" class="quiz-container">
        <div class="question" v-if="currentDetail">
          <!-- 图片加载区域 -->
          <div class="image-wrapper">
            <img
                v-show="!imageLoading"
                :src="currentDetail.imageUrl"
                alt="Herb Image"
                @load="imageLoading = false"
            />
            <div v-show="imageLoading" class="spinner">
              <!-- 简单旋转动画，可以用 CSS 动画 -->
              <div class="loader"></div>
            </div>
          </div>
          <div class="options">
            <button
                v-for="option in currentDetail.options"
                :key="option"
                @click="handleAnswer(option)"
            >
              {{ option }}
            </button>
          </div>
          <div class="feedback" v-if="feedback">{{ feedback }}</div>
        </div>
        <div v-else>
          {{ $t('quiz.loading') }}
        </div>
      </div>
      <!-- 答题完成后显示结果 -->
      <div v-else-if="quizState === 'finished'" class="result-screen">
        <h2>{{ $t('quiz.resultTitle') }}</h2>
        <ul>
          <li v-for="result in results" :key="result.id">
            {{ $t('quiz.herbId') }}: {{ result.id }} -
            {{ result.correct ? $t('quiz.correct') : $t('quiz.incorrect') }}
          </li>
        </ul>
        <div class="time-info">
          <!-- 显示总耗时（单位：秒） -->
          {{ $t('quiz.totalTime') }}: {{ totalTime }} {{ $t('quiz.seconds') }}
        </div>
        <button @click="resetQuiz">{{ $t('quiz.restart') }}</button>
      </div>
    </div>

    <!-- 全局聊天机器人保持不变 -->
    <ChatBot />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { getHerbIds, getHerbDetail, submitQuizScore } from '@/api/tcm/quiz.js';
import { useAuthStore } from '@/stores/authStore.js';
import ChatBot from "@/components/AI/ChatBot.vue";

const { t, locale } = useI18n();
const route = useRoute();
const authStore = useAuthStore();

const quizState = ref('notStarted'); // 状态：'notStarted', 'inProgress', 'finished'
const herbIds = ref([]);
const currentIndex = ref(0);
const currentDetail = ref(null);
const results = ref([]);
const feedback = ref('');
const imageLoading = ref(true); // 图片加载状态

// 记录开始时间和总耗时（单位：秒）
const quizStartTime = ref(0);
const totalTime = ref(0);

// 定义返回事件，父组件将会监听 'back' 事件
const emit = defineEmits(['back']);

const goBack = () => {
  emit('back');
};

const startQuiz = async () => {
  quizStartTime.value = Date.now();
  herbIds.value = await getHerbIds(route.params.lang);
  if (herbIds.value.length === 0) {
    alert(t('quiz.noData'));
    return;
  }
  currentIndex.value = 0;
  results.value = [];
  quizState.value = 'inProgress';
  loadNextQuestion();
};

const loadNextQuestion = async () => {
  if (currentIndex.value >= herbIds.value.length) {
    totalTime.value = Math.floor((Date.now() - quizStartTime.value) / 1000);
    quizState.value = 'finished';
    const total = results.value.length;
    const correctCount = results.value.filter(result => result.correct).length;
    const accuracy = total ? (correctCount / total) * 100 : 0;
    const username = authStore.user ? authStore.user.username : "";
    const res = await submitQuizScore(accuracy, username, totalTime.value, route.params.lang);
    console.log('Quiz result submitted:', res);
    return;
  }
  imageLoading.value = true;
  const id = herbIds.value[currentIndex.value];
  currentDetail.value = await getHerbDetail(id, route.params.lang);
  feedback.value = '';
  if (!currentDetail.value) {
    results.value.push({ id: id, selected: '', correct: false });
    currentIndex.value++;
    setTimeout(() => { loadNextQuestion(); }, 2000);
  }
};

const handleAnswer = (selectedOption) => {
  const correct = selectedOption === currentDetail.value.name;
  results.value.push({
    id: herbIds.value[currentIndex.value],
    selected: selectedOption,
    correct: correct
  });
  feedback.value = correct
      ? t('quiz.answerCorrect')
      : t('quiz.answerIncorrect', { correctAnswer: currentDetail.value.name });
  setTimeout(() => {
    currentIndex.value++;
    loadNextQuestion();
  }, 2000);
};

const resetQuiz = () => {
  quizState.value = 'notStarted';
  herbIds.value = [];
  currentIndex.value = 0;
  currentDetail.value = null;
  results.value = [];
  feedback.value = '';
  totalTime.value = 0;
};

watch(
    () => locale.value,
    async (newLang) => {
      if (quizState.value === 'inProgress' && currentDetail.value) {
        const id = herbIds.value[currentIndex.value];
        currentDetail.value = await getHerbDetail(id, newLang);
      }
    }
);
</script>

<style scoped>
.image-herb-quiz {
  position: relative;
  min-height: 100vh;
  padding: 20px;
  /* 文本居中 */
  text-align: center;
}

/* 返回按钮保持在左上角 */
.back-button {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 8px 12px;
  background-color: #4CAF50;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}

/* 新增 .quiz-main 居中主要内容 */
.quiz-main {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
}

/* 保持原有内容样式 */
.start-screen,
.result-screen {
  margin-top: 20px;
}

.quiz-container .question img {
  max-width: 100%;
  height: auto;
}

/* 图片加载区域 */
.image-wrapper {
  position: relative;
  min-height: 200px;
}

/* Spinner 样式及动画 */
.spinner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.loader {
  border: 6px solid #f3f3f3;
  border-top: 6px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.options {
  margin: 20px 0;
}

.options button {
  margin: 0 10px;
  padding: 10px 20px;
}

.feedback {
  margin-top: 10px;
  font-weight: bold;
}

.time-info {
  margin-top: 20px;
  font-size: 1.2em;
}
</style>
