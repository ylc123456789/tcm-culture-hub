<template>
  <div class="prescription-quiz">
    <div class="category-sidebar">
      <ul>
        <li
            v-for="group in groups"
            :key="group.name"
            @click="scrollToGroup(group.name)"
            class="category-item"
            :class="{ active: selectedGroup === group.name }"
        >
          {{ group.name }}
        </li>
      </ul>
    </div>

    <div v-if="feedback" class="feedback-modal">
      <div class="feedback-content">
        <p>{{ feedback }}</p>
        <button class="next-btn" @click="handleNextQuestion">{{ $t('quiz.nextQuestion') }}</button>
      </div>
    </div>

    <!-- 新增一个居中容器，将主要内容包裹其中 -->
    <div class="quiz-main">
      <button class="back-button" @click="goBack">{{ $t('quiz.backToMenu') }}</button>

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

        <div class="selected-herbs">
          <strong>{{ $t('quiz.selectedHerbs') }}</strong>
          <span v-if="selectedHerbs.length">
            {{ selectedHerbs.map(id => {
              const herb = allHerbs.find(h => h.id === id);
              return herb ? herb.name : id;
            }).join(', ') }}
          </span>
          <span v-else>
            {{ $t('quiz.noneSelected') }}
          </span>
        </div>

        <!-- 药材选择区 -->
        <div class="herb-selection">

          <!-- 搜索栏 -->
          <div class="search-bar">
            <input
                type="text"
                v-model="searchQuery"
                :placeholder="$t('herbs.searchPlaceholder')"
                class="search-input"
                @keyup.enter="searchHerbs"
            />
            <button @click="searchHerbs" class="search-btn">
              {{ $t('herbs.search') }}
            </button>
            <button @click="toggleDisplayMode" class="toggle-mode-btn">
              {{ isClassificationMode ? $t('herbs.ClassificationMode') : $t('herbs.CategoryMode') }}
            </button>
            <button @click="submitAnswer" class="submit-btn">{{ $t('quiz.submit') }}</button>
          </div>

          <div v-if="searchPerformed">
            <div class="group">
              <h2 class="group-title">{{ $t('herbs.searchResults') }}</h2>
              <div class="herb-grid">
                <div
                    v-for="herb in searchResults"
                    :key="herb.id"
                    :class="['herb-item', { selected: selectedHerbs.includes(herb.id) }]"
                    @click="toggleHerb(herb.id)"
                >
                  <img
                      v-if="herb.image"
                      :src="herb.image"
                      alt="herb image"
                      class="herb-image"
                  />
                  <div
                      class="icon"
                      :style="{ backgroundColor: `hsl(${getHue(selectedGroup)}, 60%, 80%)` }"
                  >
                    {{ herb.name[0] }}
                  </div>
                  <div class="name">{{ herb.name }}</div>
                </div>
              </div>
            </div>
          </div>
          <div v-else-if="groups.length">
            <div class="herb-grid-wrapper">
              <div class="herb-grid">
                <div
                    v-for="herb in displayHerbs"
                    :key="herb.id"
                    :class="['herb-item', { selected: selectedHerbs.includes(herb.id) }]"
                    @click="toggleHerb(herb.id)"
                >
                  <img
                      v-if="herb.image"
                      :src="herb.image"
                      alt="herb image"
                      class="herb-image"
                  />
                  <div
                      class="icon"
                      :style="{ backgroundColor: `hsl(${getHue(selectedGroup)}, 60%, 80%)` }"
                  >
                    {{ herb.name[0] }}
                  </div>
                  <div class="name">{{ herb.name }}</div>
                </div>
              </div>
            </div>
          </div>

          <p v-else-if="searchPerformed">
            {{ $t('herbs.noResults') }}
          </p>

        </div>

      </div>

      <!-- 答题完成后显示结果 -->
      <div v-else-if="quizState === 'finished'" class="result-screen">
        <h2>{{ $t('quiz.resultTitle') }}</h2>
        <ul>
          <li v-for="(item, index) in results" :key="item.questionId">
            <div class="result-item-header">
              <div class="result-left">
                {{ $t('quiz.question') }} {{ index + 1 }}: {{ $t('quiz.prescriptionTitle') }} "{{ item.prescriptionName }}"
              </div>
              <div class="result-center">
                <div><strong>{{ $t('quiz.yourAnswer') }}:</strong>
                  {{ item.selectedHerbs.map(id => {
                    const allHerbs = searchPerformed ? searchResults : displayHerbs;
                    const herb = allHerbs.find(h => h.id === id);
                    return herb ? herb.name : id;
                  }).join(', ') }}
                </div>
                <div><strong>{{ $t('quiz.correctAnswer') }}:</strong>
                  {{ item.correctHerbIds.map(id => {
                    const allHerbs = searchPerformed ? searchResults : displayHerbs;
                    const herb = allHerbs.find(h => h.id === id);
                    return herb ? herb.name : id;
                  }).join(', ') }}
                </div>
              </div>
              <div class="result-right">
                <span :class="['badge', item.correct ? 'correct' : 'incorrect']">
                  {{ item.correct ? $t('quiz.correct') : $t('quiz.incorrect') }}
                </span>
              </div>
            </div>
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
import {onMounted, ref, watch, computed} from 'vue';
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
// 用户信息
const authStore = useAuthStore();

import router from '@/router.js';

    const route = useRoute();
    const groups = ref([[]]);
    const selectedGroup = ref('');
    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);
    const isClassificationMode = ref(false);
const allHerbs = ref([]);


const loadCategories = async () => {
      const categories = await getHerbCategories(route.params.lang);
      const result = [];
      for (const category of categories) {
        const herbsInCategory = await getHerbsByCategory(category, route.params.lang);
        result.push({ name: category, herbs: herbsInCategory });
      }
      groups.value = result;
      // Append new herbs from loaded classifications to allHerbs, avoiding duplicates
      const newHerbs = groups.value.flatMap(g => g.herbs);
      newHerbs.forEach(h => {
        if (!allHerbs.value.find(existing => existing.id === h.id)) {
          allHerbs.value.push(h);
        }
      });
    };
    const loadClassifications = async () => {
      const classifications = await getHerbClassifications(route.params.lang);
      const result = [];
      for (const classification of classifications) {
        const herbsInClassification = await getHerbsByClassification(classification, route.params.lang);
        result.push({ name: classification, herbs: herbsInClassification });
      }
      groups.value = result;
      // Append new herbs from loaded classifications to allHerbs, avoiding duplicates
      const newHerbs = groups.value.flatMap(g => g.herbs);
      newHerbs.forEach(h => {
        if (!allHerbs.value.find(existing => existing.id === h.id)) {
          allHerbs.value.push(h);
        }
      });
    };
    const toggleDisplayMode = async () => {
      isClassificationMode.value = !isClassificationMode.value;
      isSearchMode.value = false;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
      if (isClassificationMode.value) {
        await loadClassifications();
        if (groups.value.length > 0) {
          selectedGroup.value = groups.value[0].name;
          herbs.value = groups.value[0].herbs;
        }
      } else {
        await loadCategories();
        // Append new herbs from loaded categories to allHerbs, avoiding duplicates
        const newHerbs = groups.value.flatMap(g => g.herbs);
        newHerbs.forEach(h => {
          if (!allHerbs.value.find(existing => existing.id === h.id)) {
            allHerbs.value.push(h);
          }
        });
        if (groups.value.length > 0) {
          selectedGroup.value = groups.value[0].name;
          herbs.value = groups.value[0].herbs;
        }
      }
    };
    const toggleSearchMode = () => {
      isSearchMode.value = !isSearchMode.value;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
    };
    const searchHerbs = async () => {
      if (!searchQuery.value.trim()) return;
      searchResults.value = await searchHerbsByName(searchQuery.value, route.params.lang);
      searchPerformed.value = true;
    };
    const viewHerbDetail = (id) => {
      router.push(`/${route.params.lang}/herbs/${id}`);
    };
    onMounted(async () => {
      await loadCategories();
    });
    watch(() => route.params.lang, async () => {
      if (isClassificationMode.value) await loadClassifications();
      else await loadCategories();
    });
    const getHue = (key) => {
      let hash = 0;
      for (let i = 0; i < key.length; i++) {
        hash = key.charCodeAt(i) + ((hash << 5) - hash);
      }
      return hash % 360;
    };
    const scrollToGroup = (name) => {
      selectedGroup.value = name;
    };
    // Watch groups and set selectedGroup to first group if not set
    watch(groups, (val) => {
      if (val && val.length && !selectedGroup.value) {
        selectedGroup.value = val[0].name;
      }
    }, { immediate: true });

    // Computed property for herbs of current group
    const displayHerbs = computed(() => {
      const group = groups.value.find(g => g.name === selectedGroup.value);
      return group ? group.herbs : [];
    });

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

// const toggleDisplayMode = async () => {
//   isClassificationMode.value = !isClassificationMode.value;
//   if (isClassificationMode.value) {
//     await loadClassificationData();
//   } else {
//     if (categories.value.length > 0) {
//       await selectCategory(categories.value[0]);
//     }
//   }
//   // 切换后清空当前选择
//   selectedHerbs.value = [];
// };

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
    correctHerbIds: [...currentQuestion.value.correctHerbIds],
    correct: correct
  });
  // 显示反馈信息
  feedback.value = correct
      ? t('quiz.answerCorrect')
      : t('quiz.answerIncorrect', { correctAnswer: currentQuestion.value.correctHerbIds.join(', ') });
  // 移除自动跳转到下一题
  // setTimeout(() => {
  //   currentIndex.value++;
  //   loadNextQuestion();
  // }, 2000);
};

const handleNextQuestion = () => {
  feedback.value = '';
  currentIndex.value++;
  loadNextQuestion();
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

onMounted(async () => {
  await startQuiz();
  await loadCategories();
});

</script>

<style scoped>
.prescription-quiz {
  position: relative;
  height: 100%;
  text-align: center;
  width: 100%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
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
  width: 1000px;
  height: 100%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg, #faf5ee);
  color: var(--text, #5d5d5a);
  padding-top: 20px;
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
  margin: 20px;
}

.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: var(--accent, #ba5f39);
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.95rem;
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


@import "../../assets/css/component.css";

/* 定义默认（明亮模式）变量 */
.herb-list {
  padding: 20px;
  background: var(--bg, #faf5ee);
  color: var(--text, #5d5d5a);
  width: 1000px;
  margin: 0 auto;
  --card-bg: #ffffff;
}

/* 明/暗模式切换 */
@media (prefers-color-scheme: dark) {
  .herb-list {
    --bg: #121212;
    --text: #e0e0e0;
    --card-bg: #1f1f1f;
  }
}

/* 切换分类按钮 */
.toggle-mode-btn {
  padding: 8px 16px;
  background-color: #ffffff;
  color: #2a2a2a;
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: background 0.2s;
  transform: translateY(15px);
}

.toggle-mode-btn:hover {
  background-color: #e3e3e3;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  justify-content: right;
  align-items: flex-end;
  gap: 8px;
  margin-bottom: 24px;
}
.search-input {
  width: 280px;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--card-bg);
  color: var(--text);
}
.search-btn {
  padding: 8px 16px;
  background-color: #ffffff;
  color: #2a2a2a;
  border: 1px solid #ccc;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: background 0.2s;
}
.search-btn:hover {
  background-color: #e3e3e3;
}

/* 分组标题 */
.group {
  margin-bottom: 32px;
}
.group-title {
  font-size: 1.3rem;
  margin: 16px 0 8px;
  border-left: 4px solid var(--accent, #ba5f39);
  padding-left: 8px;
  color: var(--text);
}

/* 卡片网格 */
.herb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

/* 单个卡片 */
.herb-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--card-bg);
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease, height 0.3s ease;
  color: var(--text);
  position: relative;
  overflow: hidden;
  height: 60px; /* Set initial height */
}
.herb-item:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
  height: 160px; /* Expand to show the full image */
  align-items: flex-end; /* Push text to bottom */
  padding: 12px;
}

.herb-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 8px;
}
.herb-item:hover .herb-image {
  opacity: 1;
}
/* 只保留 position/z-index，移除背景相关 */
.icon, .name {
  position: relative;
  z-index: 1;
}

/* 首字母徽标 */
/* 首字母徽标不加背景，保持原样 */
.icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-weight: bold;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #494949;
}

/* 药材名称 */
/* 药材名称，默认无背景 */
.name {
  flex: 1;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.herb-item:hover .name {
  background: rgba(0, 0, 0, 0.7);
  border-radius: 4px;
  padding: 6px 10px;
  white-space: normal;
  overflow: visible;
  text-overflow: initial;
  word-break: break-word;
  text-align: center;
  color: #ffffff; /* Add this line to make text bright */
}

.category-sidebar {
  position: fixed;
  top: 220px;
  left: 100px;
  width: 150px;
  height: 500px; /* Fixed height */
  overflow-y: auto; /* Enable vertical scrolling */
  background-color: var(--card-bg);
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.category-sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.category-item {
  padding: 8px 12px;
  margin-bottom: 8px;
  background-color: var(--card-bg);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  text-align: center;
  transition: background 0.2s;
}
.category-item:hover {
  background-color: #ba5f39;
  color: white;
}
.category-item.active {
  background-color: #ba5f39;
  color: #fff;
}

.herb-grid-wrapper {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 6px;
  margin-bottom: 20px;
}
.herb-item.selected {
  background-color: #ba5f39;
  color: #fff;
}
.herb-item.selected .name {
  color: #fff;
}
.herb-item.selected .icon {
  color: #fff;
}

.submit-btn {
  margin-top: 20px;
  padding: 10px 24px;
  background-color: var(--accent, #ba5f39);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
}

.submit-btn:hover {
  background-color: #9c4a2d;
  transform: translateY(-2px);
}
.selected-herbs {
  margin-top: 20px;
  padding: 10px 16px;
  background: var(--card-bg);
  border-radius: 6px;
  font-size: 0.95rem;
  color: var(--text);
  text-align: left;
}

/* Minimalist rectangular modal with white background and semi-transparent overlay */
.feedback-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4); /* semi-transparent overlay */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.feedback-content {
  background: var(--card-bg, #ffffff);
  color: var(--text, #333);
  border: 1px solid #ccc;
  border-radius: 12px;
  padding: 24px 32px;
  font-size: 1.1rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  max-width: 480px;
  width: 80%;
  text-align: center;
}

@media (prefers-color-scheme: dark) {
  .feedback-content {
    background: var(--card-bg, #1e1e1e);
    color: var(--text, #e0e0e0);
    border: 1px solid #555;
  }
}

.next-btn {
  margin-top: 16px;
  padding: 8px 20px;
  background-color: var(--accent, #ba5f39);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.next-btn:hover {
  background-color: #9c4a2d;
}

.result-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.result-left {
  flex: 1;
  text-align: left;
}

.result-center {
  flex: 2;
  text-align: center;
}

.result-right {
  flex: 1;
  text-align: right;
}
</style>



