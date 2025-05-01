<template>
  <div class="prescription-quiz">
    <!-- 固定在页面左上角的返回按钮 -->
    <button class="back-button" @click="goBack">{{ $t('quiz.backToMenu') }}</button>

    <!-- 新增一个居中容器，将主要内容包裹其中 -->
    <div class="quiz-main">
      <!-- 答题进行中 -->
      <div v-if="quizState === 'inProgress'" class="quiz-container">
        <!-- 显示当前题目的药方名称，并显示题目 id 和难度 -->
        <h2>
          {{ $t('quiz.prescriptionTitle') }}: {{ currentQuestion.prescriptionName }}
        </h2>
        <div class="question-info">
          {{ $t('quiz.questionId') }}: {{ currentQuestion.id }} &nbsp;
          {{ $t('quiz.difficulty') }}: {{ currentQuestion.difficulty }}
        </div>

        <!-- 药材选择区 -->
        <div class="herb-selection">
          <!-- 切换分类 / 性味模式按钮 -->
          <button @click="toggleDisplayMode" class="toggle-mode-btn">
            {{ isClassificationMode ? $t('herbs.backToCategoryMode') : $t('herbs.enterClassificationMode') }}
          </button>
          <!-- 性味分类模式下 -->
          <div v-if="isClassificationMode">
            <div class="classifications">
              <button
                  v-for="classf in classifications"
                  :key="classf"
                  @click="selectClassification(classf)"
                  :class="{ active: classf === selectedClassification }"
              >
                {{ classf }}
              </button>
            </div>
          </div>
          <!-- 分类模式下 -->
          <div v-else>
            <div class="categories">
              <button
                  v-for="cat in categories"
                  :key="cat"
                  @click="selectCategory(cat)"
                  :class="{ active: cat === selectedCategory }"
              >
                {{ cat }}
              </button>
            </div>
          </div>
          <!-- 药材列表 -->
          <div class="herb-list">
            <button
                v-for="herb in herbs"
                :key="herb.id"
                :class="{ selected: selectedHerbs.includes(herb.id) }"
                @click="toggleHerb(herb.id)"
            >
              {{ herb.name }}
            </button>
          </div>
        </div>

        <button @click="submitAnswer">{{ $t('quiz.submit') }}</button>

        <!-- 显示本题反馈 -->
        <div v-if="feedback" class="feedback">
          {{ feedback }}
        </div>
      </div>

      <!-- 答题完成后显示结果 -->
      <div v-else-if="quizState === 'finished'" class="result-screen">
        <h2>{{ $t('quiz.resultTitle') }}</h2>
        <ul>
          <li v-for="(item, index) in results" :key="item.questionId">
            <span>
              {{ $t('quiz.question') }} {{ index + 1 }}: {{ $t('quiz.prescriptionTitle') }} "{{ item.prescriptionName }}"
            </span>
            <span :class="['badge', item.correct ? 'correct' : 'incorrect']">
              {{ item.correct ? $t('quiz.correct') : $t('quiz.incorrect') }}
            </span>
          </li>
        </ul>
        <p>{{ $t('quiz.accuracy') }}: {{ accuracy }}%</p>
        <div class="time-info">
          <!-- 显示总耗时（单位：秒） -->
          {{ $t('quiz.totalTime') }}: {{ totalTime }} {{ $t('quiz.seconds') }}
        </div>
        <button @click="resetQuiz">{{ $t('quiz.restart') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import {onMounted, ref, watch} from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore.js';
import {
  getHerbCategories,
  getHerbsByCategory,
  getHerbClassifications,
  getHerbsByClassification
} from '@/api/tcm/herbwiki.js';
import { getPrescriptionQuestion, submitPrescriptionQuizScore } from '@/api/tcm/quiz.js';

// 多语言
const { t, locale } = useI18n();
// 路由
const route = useRoute();
// 用户信息
const authStore = useAuthStore();

// quiz 状态：'notStarted', 'inProgress', 'finished'
const quizState = ref('inProgress');
// 当前题目索引（共5题）
const currentIndex = ref(0);
const totalQuestions = 5;
// 当前难度，初始为 1
const currentDifficulty = ref(1);

// 当前题目的数据
const currentQuestion = ref({
  id: '',
  prescriptionName: '',
  correctHerbIds: [],
  difficulty: 1
});

// 记录每题答题结果，结构：{ questionId, prescriptionName, selectedHerbs, correct }
const results = ref([]);
// 当前题反馈信息
const feedback = ref('');

// 药材选择相关
const categories = ref([]);
const selectedCategory = ref('');
const herbs = ref([]);
const isClassificationMode = ref(false);
const classifications = ref([]);
const selectedClassification = ref('');
const selectedHerbs = ref([]);

// 新增：记录测验开始时间和总耗时（单位：秒）
const quizStartTime = ref(0);
const totalTime = ref(0);

// 定义返回事件，父组件将会监听 'back' 事件
const emit = defineEmits(['back']);

const goBack = () => {
  // 通知父组件返回菜单
  emit('back');
};

// 加载药材数据：按分类方式
const loadHerbData = async () => {
  categories.value = await getHerbCategories(route.params.lang);
  if (categories.value.length > 0) {
    await selectCategory(categories.value[0]);
  }
};

// 加载性味分类数据
const loadClassificationData = async () => {
  classifications.value = await getHerbClassifications(route.params.lang);
  if (classifications.value.length > 0) {
    await selectClassification(classifications.value[0]);
  }
};

const toggleDisplayMode = async () => {
  isClassificationMode.value = !isClassificationMode.value;
  if (isClassificationMode.value) {
    await loadClassificationData();
  } else {
    if (categories.value.length > 0) {
      await selectCategory(categories.value[0]);
    }
  }
  // 切换后清空当前选择
  selectedHerbs.value = [];
};

const selectCategory = async (cat) => {
  selectedCategory.value = cat;
  herbs.value = await getHerbsByCategory(cat, route.params.lang);
};

const selectClassification = async (classf) => {
  selectedClassification.value = classf;
  herbs.value = await getHerbsByClassification(classf, route.params.lang);
};

const toggleHerb = (id) => {
  if (selectedHerbs.value.includes(id)) {
    selectedHerbs.value = selectedHerbs.value.filter(hid => hid !== id);
  } else {
    selectedHerbs.value.push(id);
  }
};

// 加载下一题
const loadNextQuestion = async () => {
  if (currentIndex.value >= totalQuestions) {
    // 测验结束：计算总耗时（秒）
    totalTime.value = Math.floor((Date.now() - quizStartTime.value) / 1000);
    quizState.value = 'finished';
    return;
  }
  // 重置当前药材选择和反馈
  selectedHerbs.value = [];
  feedback.value = '';

  // 使用当前难度值请求题目
  const doneIds = results.value.map(item => item.questionId);
  const question = await getPrescriptionQuestion(route.params.lang, currentDifficulty.value, doneIds);
  if (question) {
    currentQuestion.value = {
      id: question.id,
      prescriptionName: question.prescriptionName,
      correctHerbIds: question.correctHerbIds,
      difficulty: question.difficulty
    };
  } else {
    // 获取题目失败时，结束测试
    quizState.value = 'finished';
  }
};

// 开始测试
const startQuiz = async () => {
  // 记录测试开始时间
  quizStartTime.value = Date.now();

  // 初始化题目索引、当前难度和结果数组
  currentIndex.value = 0;
  currentDifficulty.value = 1;
  results.value = [];
  quizState.value = 'inProgress';
  // 加载药材选择数据（分类数据）
  await loadHerbData();
  // 加载第一题
  await loadNextQuestion();
};

// 提交当前题答案
const submitAnswer = async () => {
  if (selectedHerbs.value.length === 0) {
    alert(t('quiz.selectAtLeastOneHerb'));
    return;
  }
  // 判断答案是否正确（简单比较两个数组，忽略顺序）
  const correctSet = new Set(currentQuestion.value.correctHerbIds);
  const userSet = new Set(selectedHerbs.value);
  let correct = true;
  if (correctSet.size !== userSet.size) {
    correct = false;
  } else {
    for (let id of correctSet) {
      if (!userSet.has(id)) {
        correct = false;
        break;
      }
    }
  }

  // 根据答题结果调整难度
  if (correct) {
    if (currentDifficulty.value < 3) {
      currentDifficulty.value++;
    }
  } else {
    if (currentDifficulty.value > 1) {
      currentDifficulty.value--;
    }
  }

  // 保存本题结果记录
  results.value.push({
    questionId: currentQuestion.value.id,
    prescriptionName: currentQuestion.value.prescriptionName,
    selectedHerbs: [...selectedHerbs.value],
    correct: correct
  });
  // 显示反馈信息
  feedback.value = correct
      ? t('quiz.answerCorrect')
      : t('quiz.answerIncorrect', { correctAnswer: currentQuestion.value.correctHerbIds.join(', ') });
  // 2秒后加载下一题
  setTimeout(() => {
    currentIndex.value++;
    loadNextQuestion();
  }, 2000);
};

const accuracy = ref(0);
watch(quizState, async (newState) => {
  if (newState === 'finished') {
    const total = results.value.length;
    const correctCount = results.value.filter(item => item.correct).length;
    accuracy.value = total ? Math.round((correctCount / total) * 100) : 0;
    // 提交分数时依然传递 username 和 totalTime
    const username = authStore.user ? authStore.user.username : '';
    const res = await submitPrescriptionQuizScore(accuracy.value, username, totalTime.value, route.params.lang);
    console.log('Prescription quiz score submitted:', res);
  }
});

// 监听语言切换，若答题中则重新加载当前题目的药材数据
watch(() => route.params.lang, async () => {
  if (quizState.value === 'inProgress') {
    await loadHerbData();
    // 可选：当前题详情也可重新加载
  }
});

// 重置测试，回到初始状态并自动开始
const resetQuiz = () => {
  quizState.value = 'inProgress';
  currentIndex.value = 0;
  currentDifficulty.value = 1;
  results.value = [];
  feedback.value = '';
  selectedHerbs.value = [];
  currentQuestion.value = { id: '', prescriptionName: '', correctHerbIds: [], difficulty: 1 };
  totalTime.value = 0;
  startQuiz();
};

onMounted(() => {
  startQuiz();
});

</script>

<style scoped>
.prescription-quiz {
  position: relative;
  height: 100%;
  text-align: center;
  width: 70%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg, #faf5ee);
  color: var(--text, #5d5d5a);
}

/* 固定在左上角的返回按钮 */
.back-button {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 8px 12px;
  background-color: #9c4a2d;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}

/* 居中主要内容的容器 */
.quiz-main {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
}

/* 其余原有样式 */
.start-screen,
.result-screen {
  margin-top: 20px;
}

.question-info {
  margin-bottom: 10px;
  font-size: 14px;
  color: #555;
}

.herb-selection {
  margin: 20px 0;
}

.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.categories,
.classifications {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.categories button,
.classifications button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.categories button.active,
.classifications button.active {
  background-color: #4CAF50;
  color: white;
}

.herb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.herb-list button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.herb-list button.selected {
  background-color: #4CAF50;
  color: white;
}

.feedback {
  margin-top: 10px;
  font-weight: bold;
}

.time-info {
  margin-top: 15px;
  font-size: 1.2em;
}

/* New styles for result screen */

.result-screen button {
  margin-top: 20px;
  padding: 10px 24px;
  background-color: #ba5f39;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
}

.result-screen button:hover {
  background-color: #9c4a2d;
  transform: translateY(-2px);
}

.result-screen ul {
  list-style: none;
  padding: 0;
  margin: 0 auto;
  width: 80%;
  text-align: left;
}

.result-screen li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #eee;
}

.result-screen li:last-child {
  border-bottom: none;
}

.result-screen .badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.85em;
  font-weight: bold;
}

.result-screen .correct {
  background-color: #d4edda;
  color: #155724;
}

.result-screen .incorrect {
  background-color: #f8d7da;
  color: #721c24;
}
</style>
