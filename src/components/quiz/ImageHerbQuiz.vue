<template>
  <div class="image-herb-quiz">
    <!-- 添加一个返回按钮 -->
    <button class="back-button" @click="goBack">{{ $t('quiz.backToMenu') }}</button>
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
const imageLoading = ref(true); // 新增：图片加载状态

// 新增：记录开始时间和总耗时（单位：秒）
const quizStartTime = ref(0);
const totalTime = ref(0);

// 定义返回事件，父组件将会监听 'back' 事件
const emit = defineEmits(['back']);

const goBack = () => {
  // 通知父组件返回菜单
  emit('back');
};

const startQuiz = async () => {
  // 记录测试开始时间
  quizStartTime.value = Date.now();

  // 根据当前语言获取药材 id 数组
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
    // 测试结束：计算总耗时（单位：秒，可调整为毫秒）
    totalTime.value = Math.floor((Date.now() - quizStartTime.value) / 1000);
    quizState.value = 'finished';
    // 计算正确率
    const total = results.value.length;
    const correctCount = results.value.filter(result => result.correct).length;
    const accuracy = total ? (correctCount / total) * 100 : 0;
    // 若用户未登录，则传空字符串作为 username
    const username = authStore.user ? authStore.user.username : "";
    // 提交测试结果：正确率、总耗时和当前用户的 username
    const res = await submitQuizScore(accuracy, username, totalTime.value, route.params.lang);
    console.log('Quiz result submitted:', res);
    return;
  }
  // 每次加载题目前将图片加载状态重置为 true
  imageLoading.value = true;
  const id = herbIds.value[currentIndex.value];
  currentDetail.value = await getHerbDetail(id, route.params.lang);
  feedback.value = '';
  // 若获取详情失败，则直接标记错误并跳过该题
  if (!currentDetail.value) {
    results.value.push({ id: id, selected: '', correct: false });
    currentIndex.value++;
    setTimeout(() => {
      loadNextQuestion();
    }, 2000);
  }
};

const handleAnswer = (selectedOption) => {
  // 根据返回数据中的 name 判断答案是否正确
  const correct = selectedOption === currentDetail.value.name;
  results.value.push({
    id: herbIds.value[currentIndex.value],
    selected: selectedOption,
    correct: correct
  });
  feedback.value = correct
      ? t('quiz.answerCorrect')
      : t('quiz.answerIncorrect', { correctAnswer: currentDetail.value.name });
  // 2秒后加载下一题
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
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  padding: 20px;
}

.start-screen,
.result-screen {
  margin-top: 100px;
}

.quiz-container .question img {
  max-width: 100%;
  height: auto;
}

/* 图片加载区域 */
.image-wrapper {
  position: relative;
  min-height: 200px; /* 根据需要设置一个合适的高度 */
}

/* Spinner 样式 */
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

/* Spinner 动画 */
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
