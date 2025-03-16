<template>
  <div class="image-herb-quiz">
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
      <button @click="resetQuiz">{{ $t('quiz.restart') }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { getHerbIds, getHerbDetail, submitQuizScore } from '@/api/tcm/quiz.js';
import { useAuthStore } from '@/stores/authStore';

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

const startQuiz = async () => {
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
    quizState.value = 'finished';
    // 计算正确率
    const total = results.value.length;
    const correctCount = results.value.filter(result => result.correct).length;
    const accuracy = total ? (correctCount / total) * 100 : 0;
    // 若用户未登录，则传空字符串作为 username
    const username = authStore.user ? authStore.user.username : "";
    // 提交测试结果：正确率和当前用户的 username
    const res = await submitQuizScore(accuracy, username, route.params.lang);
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
</style>
