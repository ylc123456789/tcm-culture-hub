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

    <div class="quiz-main">
      <button class="back-button" @click="goBack">{{ $t('quiz.backToMenu') }}</button>

      <div v-if="quizState === 'inProgress'" class="quiz-container">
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

        <div class="herb-selection">

          <div class="search-bar">
            <input
                type="text"
                v-model="searchQuery"
                :placeholder="$t('herbs.searchPlaceholder')"
                class="search-input"
                @keyup.enter="searchHerbs"
            />
            <button
                v-if="searchPerformed"
                @click="clearSearch"
                class="clear-btn"
                :title="$t('herbs.clearSearch')"
            >×</button>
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
                    @mouseenter="loadImage(herb.id, herb.image)"
                    @click="toggleHerb(herb.id)"
                >
                  <img
                      v-if="loadedImages[herb.id]"
                      :src="loadedImages[herb.id]"
                      alt="herb image"
                      class="herb-image"
                  />
                  <div
                      class="icon"
                      :style="{ backgroundColor: herb.color }"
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
                    @mouseenter="loadImage(herb.id, herb.image)"
                    @click="toggleHerb(herb.id)"
                >
                  <img
                      v-if="loadedImages[herb.id]"
                      :src="loadedImages[herb.id]"
                      alt="herb image"
                      class="herb-image"
                  />
                  <div
                      class="icon"
                      :style="{ backgroundColor: herb.color }"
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
                    const herb = allHerbs.find(h => h.id === id);
                    return herb ? herb.name : id;
                  }).join(', ') }}
                </div>
                <div><strong>{{ $t('quiz.correctAnswer') }}:</strong>
                  {{ item.correctHerbIds.map(id => {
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
          {{ $t('quiz.totalTime') }}: {{ totalTime }} {{ $t('quiz.seconds') }}
        </div>
        <button @click="resetQuiz">{{ $t('quiz.restart') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>

// =============================
// Imports
// =============================
import { onMounted, ref, watch, computed, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore.js';
import router from '@/router.js';

import {
  getHerbCategories,
  getHerbsByCategory,
  getHerbClassifications,
  getHerbsByClassification,
  searchHerbsByName
} from '@/api/tcm/herbwiki.js';
import { getPrescriptionQuestion, submitPrescriptionQuizScore } from '@/api/tcm/quiz.js';

// =============================
// i18n, Routing & Store
// =============================
const { t, locale } = useI18n();
const route = useRoute();
const authStore = useAuthStore();
const emit = defineEmits(['back']);

// =============================
// Reactive State
// =============================
const groups = ref([]);
const selectedGroup = ref('');
const allHerbs = ref([]);

const searchQuery = ref('');
const searchResults = ref([]);
const searchPerformed = ref(false);

const isClassificationMode = ref(false);

const selectedHerbs = ref([]);

// lazy-loaded images store
const loadedImages = reactive({});

// Computed: herbs of current group
const displayHerbs = computed(() => {
  const grp = groups.value.find(g => g.name === selectedGroup.value);
  return grp ? grp.herbs : [];
});

// =============================
// Quiz State
// =============================
const quizState = ref('inProgress');
const currentIndex = ref(0);
const totalQuestions = 5;
const currentDifficulty = ref(1);
const currentQuestion = ref({ id: '', prescriptionName: '', correctHerbIds: [], difficulty: 1 });
const results = ref([]);
const feedback = ref('');
const accuracy = ref(0);
const quizStartTime = ref(0);
const totalTime = ref(0);

// =============================
// Utility: generate hue
// =============================
const getHue = key => {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = key.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash % 360;
};

const scrollToGroup = name => {
  if (searchPerformed.value) return;
  const el = document.getElementById(`group-${name}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  selectedGroup.value = name;
};

const goBack = () => emit('back');

// =============================
// Load groups
// =============================
const loadCategories = async () => {
  const cats = await getHerbCategories(route.params.lang);
  const result = [];
  for (const cat of cats) {
    const herbs = await getHerbsByCategory(cat, route.params.lang);
    const hue = getHue(cat);
    herbs.forEach(h => h.color = `hsl(${hue},60%,80%)`);
    result.push({ name: cat, herbs });
    herbs.forEach(h => { if (!allHerbs.value.some(a => a.id === h.id)) allHerbs.value.push(h); });
  }
  groups.value = result;
};

const loadClassifications = async () => {
  const clss = await getHerbClassifications(route.params.lang);
  const result = [];
  for (const cls of clss) {
    const herbs = await getHerbsByClassification(cls, route.params.lang);
    const hue = getHue(cls);
    herbs.forEach(h => h.color = `hsl(${hue},60%,80%)`);
    result.push({ name: cls, herbs });
    herbs.forEach(h => { if (!allHerbs.value.some(a => a.id === h.id)) allHerbs.value.push(h); });
  }
  groups.value = result;
};

// =============================
// Mode & search
// =============================
const toggleDisplayMode = async () => {
  isClassificationMode.value = !isClassificationMode.value;
  searchQuery.value = '';
  searchResults.value = [];
  searchPerformed.value = false;
  if (isClassificationMode.value) await loadClassifications();
  else await loadCategories();
  if (groups.value.length) selectedGroup.value = groups.value[0].name;
};

const searchHerbs = async () => {
  if (!searchQuery.value.trim()) return;
  const res = await searchHerbsByName(searchQuery.value, route.params.lang);
  const colored = res.map(h => {
    const grp = groups.value.find(g => g.herbs.some(x => x.id === h.id));
    const hue = getHue(grp ? grp.name : h.name);
    return { ...h, color: `hsl(${hue},60%,80%)` };
  });
  searchResults.value = colored;
  searchPerformed.value = true;
};

const clearSearch = () => {
  searchQuery.value = '';
  searchResults.value = [];
  searchPerformed.value = false;
};

// =============================
// Lazy load image on hover
// =============================
const loadImage = (id, url) => {
  if (!loadedImages[id]) loadedImages[id] = url;
};

// =============================
// Herb selection toggle
// =============================
const toggleHerb = id => {
  const idx = selectedHerbs.value.indexOf(id);
  if (idx >= 0) selectedHerbs.value.splice(idx, 1);
  else selectedHerbs.value.push(id);
};

// =============================
// Quiz logic
// =============================
const loadNextQuestion = async () => {
  if (currentIndex.value >= totalQuestions) {
    totalTime.value = Math.floor((Date.now() - quizStartTime.value) / 1000);
    quizState.value = 'finished';
    return;
  }
  selectedHerbs.value = [];
  feedback.value = '';
  const done = results.value.map(r => r.questionId);
  const q = await getPrescriptionQuestion(route.params.lang, currentDifficulty.value, done);
  if (q) currentQuestion.value = { id: q.id, prescriptionName: q.prescriptionName, correctHerbIds: q.correctHerbIds, difficulty: q.difficulty };
  else quizState.value = 'finished';
};

const startQuiz = async () => {
  quizStartTime.value = Date.now();
  currentIndex.value = 0;
  currentDifficulty.value = 1;
  results.value = [];
  quizState.value = 'inProgress';
  await loadCategories();
  if (groups.value.length) selectedGroup.value = groups.value[0].name;
  await loadNextQuestion();
};

const submitAnswer = async () => {
  if (!selectedHerbs.value.length) return alert(t('quiz.selectAtLeastOneHerb'));
  const userSet = new Set(selectedHerbs.value);
  const correctSet = new Set(currentQuestion.value.correctHerbIds);
  const correct = userSet.size === correctSet.size && [...correctSet].every(i => userSet.has(i));
  if (correct && currentDifficulty.value < 3) currentDifficulty.value++;
  if (!correct && currentDifficulty.value > 1) currentDifficulty.value--;
  results.value.push({ questionId: currentQuestion.value.id, prescriptionName: currentQuestion.value.prescriptionName, selectedHerbs: [...selectedHerbs.value], correctHerbIds: [...currentQuestion.value.correctHerbIds], correct });
  feedback.value = correct ? t('quiz.answerCorrect') : t('quiz.answerIncorrect', { correctAnswer: currentQuestion.value.correctHerbIds.join(', ') });
};

const handleNextQuestion = () => { feedback.value = ''; currentIndex.value++; loadNextQuestion(); };
const resetQuiz = () => { quizState.value='inProgress'; currentIndex.value=0; currentDifficulty.value=1; results.value=[]; feedback.value=''; selectedHerbs.value=[]; currentQuestion.value={id:'',prescriptionName:'',correctHerbIds:[],difficulty:1}; totalTime.value=0; startQuiz(); };

// =============================
// Watchers
// =============================
watch(quizState, async s => { if(s==='finished'){ const total=results.value.length; accuracy.value=total?Math.round(results.value.filter(r=>r.correct).length/total*100):0; const user=authStore.user?.username||''; await submitPrescriptionQuizScore(accuracy.value,user,totalTime.value,route.params.lang);} });
watch(()=>route.params.lang, async ()=>{ if(searchPerformed.value) await searchHerbs(); else if(isClassificationMode.value) await loadClassifications(); else await loadCategories(); });

// =============================
// Lifecycle
// =============================
onMounted(startQuiz);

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

.clear-btn {
  background: transparent;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: var(--text);
  padding: 4px;
}
.clear-btn:hover {
  color: #ba5f39;
}

</style>



