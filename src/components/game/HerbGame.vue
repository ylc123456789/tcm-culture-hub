<template>
  <div class="herb-game">
    <div class="herb-game-herbs">

      <!-- 切换分类 / 性味模式按钮 -->
      <button @click="toggleDisplayMode" class="toggle-mode-btn">
        {{ isClassificationMode
          ? $t('herbs.ClassificationMode')
          : $t('herbs.CategoryMode') }}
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
      <div class="herb-list" >
        <button
            v-for="herb in paginatedHerbs"
            :key="herb.id"
            :class="{ selected: selectedHerbs.some(h => h.id === herb.id) }"
            @click="toggleHerb(herb.id)"
        >
          <div v-if="!imageLoaded[herb.id]" class="custom-spinner"></div>
          <img
              :src="herb.image"
              class="herb-image"
              @load="imageLoaded[herb.id] = true"
              v-show="imageLoaded[herb.id]"
          />
          <span>{{ herb.name }}</span>
        </button>
        <div class="pagination-controls">
          <button @click="prevPage" :disabled="currentPage === 1">‹</button>
          <span class="pagination-info">{{ currentPage }} / {{ totalPages }}</span>
          <button @click="nextPage" :disabled="currentPage === totalPages">›</button>
        </div>
      </div>
    </div>

    <div class="herb-submit">
      <!-- 显示已选择药材 -->
      <div class="selected-herbs">
        <div class="selected-herbs__content">
          <h3>{{ $t('game.selectedHerbs') }}</h3>
          <div class="selected-herb-list">
            <div
                v-for="(herb, index) in selectedHerbs"
                :key="herb.id"
                class="herb-ball"
                :style="getHerbStyle(index)"
                @click="removeHerb(herb.id)"
            >
              <span>{{ herb.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 炉子按钮 -->
      <div class="cauldron-wrapper">
        <button class="submit-btn" @click="startPharmacyProcess">
          {{ $t('game.submit') }}
        </button>
      </div>

      <!-- 游戏结果弹窗 -->
      <div v-if="showResultModal" class="result-modal-overlay">
        <div class="result-modal">
          <h2>{{ $t('game.result') }}</h2>
          <div class="result-section">
            <h3>{{ $t('game.made') }}</h3>
            <ul>
              <li v-if="!herbGameResult || !herbGameResult.precisionResult || herbGameResult.precisionResult.length === 0">
                {{ $t('game.none') }}
              </li>
              <li v-else v-for="item in herbGameResult.precisionResult" :key="'p-' + item.id">
                <router-link :to="`/${route.params.lang}/prescriptions/${item.id}`">
                  {{ item.name }}
                </router-link>
              </li>
            </ul>

            <h3>{{ $t('game.guess') }}</h3>
            <ul>
              <li v-if="!herbGameResult || !herbGameResult.guessResult || herbGameResult.guessResult.length === 0">
                {{ $t('game.none') }}
              </li>
              <li v-else v-for="item in herbGameResult.guessResult" :key="'g-' + item.id">
                <router-link :to="`/${route.params.lang}/prescriptions/${item.id}`">
                  {{ item.name }}
                </router-link>
              </li>
            </ul>
          </div>
          <button class="close-btn" @click="showResultModal = false">
            {{ $t('game.close') }}
          </button>
        </div>
      </div>
    </div>
    <!-- 流程图片浮层 -->
    <div v-if="currentProcessStep > 0" class="process-images-overlay">
      <div class="process-images">
        <img v-if="currentProcessStep === 1" src="/process1.png" alt="步骤1" />
        <img v-if="currentProcessStep === 2" src="/process2.png" alt="步骤2" />
        <img v-if="currentProcessStep === 3" src="/process3.png" alt="步骤3" />
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  getHerbCategories,
  getHerbsByCategory,
  getHerbClassifications,
  getHerbsByClassification
} from '@/api/tcm/herbwiki.js';
import { getFuzzyPrescription } from '@/api/tcm/gameApi.js';

const imageLoaded = ref({});

// 动态生成药材的样式，避免重叠并按顺序排列
const getHerbStyle = (index) => {
  // Calculate container width as 30% of window (right side ~50%)
  const containerWidth = window.innerWidth * 0.3;
  const columns = Math.max(1, Math.floor(containerWidth / 100)); // ~100px per item incl. gap, at least 1 column
  const gap = 20;
  const row = Math.floor(index / columns);
  const col = index % columns;
  return {
    top: `${row * (80 + gap)}px`,
    left: `${col * (80 + gap)}px`
  };
};

export default {
  name: 'HerbGame',
  props: {
    lang: {
      type: String,
      default: 'zh'
    }
  },
  setup() {
    const { t } = useI18n();
    const route = useRoute();

    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    const selectedHerbs = ref([]);
    const herbGameResult = ref(null);

    const isShaking = ref(false);
    const showSmoke = ref(false);
    const showFlash = ref(false);

    const showResultModal = ref(false);

    // --- Pagination ---
    const currentPage = ref(1);
    const itemsPerPage = 20;

    const totalPages = computed(() =>
      Math.ceil(herbs.value.length / itemsPerPage)
    );

    const paginatedHerbs = computed(() =>
      herbs.value.slice(
        (currentPage.value - 1) * itemsPerPage,
        currentPage.value * itemsPerPage
      )
    );

    const nextPage = () => {
      if (currentPage.value < totalPages.value) currentPage.value++;
    };

    const prevPage = () => {
      if (currentPage.value > 1) currentPage.value--;
    };
    // --- End Pagination ---

    const loadGameData = async () => {
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
    };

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
      } else if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      herbGameResult.value = null;
    };

    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
      currentPage.value = 1;
    };

    const selectClassification = async (classf) => {
      selectedClassification.value = classf;
      herbs.value = await getHerbsByClassification(classf, route.params.lang);
      currentPage.value = 1;
    };

    const toggleHerb = (id) => {
      const herb = herbs.value.find(h => h.id === id);
      if (!herb) return;
      const exists = selectedHerbs.value.find(h => h.id === id);
      if (exists) {
        selectedHerbs.value = selectedHerbs.value.filter(h => h.id !== id);
      } else {
        selectedHerbs.value.push({ id: herb.id, name: herb.name });
      }
    };

    const removeHerb = (id) => {
      selectedHerbs.value = selectedHerbs.value.filter(h => h.id !== id);
    };

    const submitHerbGame = async () => {
      if (selectedHerbs.value.length === 0) {
        alert(t('game.alertSelectHerb'));
        return;
      }

      isShaking.value = true;
      showSmoke.value = true;
      showFlash.value = true;
      showResultModal.value = false;

      const herbIds = selectedHerbs.value.map(h => h.id);
      const result = await getFuzzyPrescription(herbIds, route.params.lang);

      isShaking.value = false;
      showSmoke.value = false;
      showFlash.value = false;

      herbGameResult.value = result;
      showResultModal.value = true;
    };

    onMounted(loadGameData);

    watch(() => route.params.lang, async () => {
      if (!isClassificationMode.value) {
        await loadGameData();
      } else {
        await loadClassificationData();
      }
      // ✅ 语言变化后，更新 selectedHerbs 的名称
      if (selectedHerbs.value.length > 0) {
        const selectedIds = selectedHerbs.value.map(h => h.id);
        selectedHerbs.value = selectedIds
            .map(id => herbs.value.find(h => h.id === id))
            .filter(Boolean); // 去掉 null 的情况
      }
      if (herbGameResult.value && selectedHerbs.value.length > 0) {
        await submitHerbGame();
      }
    });

    // --- 新增流程步骤 ---
    const currentProcessStep = ref(0);
    // 新流程: 每次只显示一张图片，3步后弹窗
    const startPharmacyProcess = () => {
      if (selectedHerbs.value.length === 0) {
        alert(t('game.alertSelectHerb'));
        return;
      }
      herbGameResult.value = null;
      currentProcessStep.value = 1;

      setTimeout(() => currentProcessStep.value = 2, 1000);
      setTimeout(() => currentProcessStep.value = 3, 2000);
      setTimeout(() => {
        currentProcessStep.value = 0;
        submitHerbGame();
      }, 3000);
    };
    // --- end 新增 ---

    return {
      categories,
      selectedCategory,
      herbs,
      isClassificationMode,
      classifications,
      selectedClassification,
      toggleDisplayMode,
      selectCategory,
      selectClassification,
      selectedHerbs,
      toggleHerb,
      removeHerb,
      submitHerbGame,
      herbGameResult,
      getHerbStyle,
      isShaking,
      showSmoke,
      showFlash,
      showResultModal,
      imageLoaded,
      route,
      paginatedHerbs,
      currentPage,
      totalPages,
      nextPage,
      prevPage,
      currentProcessStep,
      startPharmacyProcess
    };
  }
};
</script>


<style scoped>
@import "../../assets/css/component.css";

.herb-game {
  background: url('/herbGameBg.png') center center no-repeat;
  background-size: cover;
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: row; /* 改为横向排列 */
}

.herb-game-herbs {
  width: 50%;
  padding: 20px;
}

.herb-submit {
  width: 50%;
  padding: 20px;
}

.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #ba5f39;
  border-radius: 5px;
  cursor: pointer;
}

/* 分类横向滚动（classifications） */
.categories {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.classifications {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-height: 80px;
  overflow-y: auto;
  padding-bottom: 5px;
  scrollbar-width: thin;
  scrollbar-color: #ba5f39 transparent;
}

/* For Webkit browsers */
.classifications::-webkit-scrollbar {
  height: 6px;
}
.classifications::-webkit-scrollbar-track {
  background: transparent;
}
.classifications::-webkit-scrollbar-thumb {
  background-color: #ba5f39;
  border-radius: 3px;
}

.classifications button {
  flex: 0 0 auto;
}

.categories button,
.classifications button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #ba5f39;
  border-radius: 5px;
  cursor: pointer;
}
.categories button.active,
.classifications button.active {
  background-color: #ba5f39;
  color: white;
}

/* 药材列表容器 */
.herb-list {
  position: relative;
  overflow: visible;
  display: flex;
  flex-wrap: wrap;
  margin-top: 10px;
  padding-top: 40px;
  margin-left: auto;
  margin-right: auto;
  width: 80%;
  /* 允许纵向滚动 -- removed overflow-y: auto */
  align-items: flex-start;
  align-content: flex-start;
  justify-content: center;
}

/* 方形药材按钮：固定比例、柜子背景 */
.herb-list button {
  position: relative; /* 绝对定位子元素需要 */
  width: 19%;        /* 按钮宽度 */
  aspect-ratio: 1 / 1; /* 强制正方形 */
  cursor: pointer;
  text-align: center;
  box-sizing: border-box;
  border: none;
  outline: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: url('/cabinet.png') center center no-repeat; /* 默认柜子背景 */
  background-size: 80% auto;
  overflow: visible;  /* 允许放大的图片“溢出”到外面 */
  z-index: 1;
}

.herb-list button:hover {
  filter: brightness(1.05);
  z-index: 10;
}

.herb-list button span {
  position: static;      /* 保持流式布局 */
  margin-top: -2.75em;    /* 改成相对单位，0.5em 意味着“半个字体高度” */
  color: #b8860b;        /* 深金色 (DarkGoldenRod)，看起来像中药方上的字色 */
  font-weight: bold;     /* 加粗更有质感 */
  background: none;      /* 保持无背景 */
  padding: 0;
}

/* 2. hover 时，将 span 绝对定位到图片下方 */
.herb-list button:hover span {
  position: absolute;
  bottom: 10px;           /* 距离按钮底部 10px，你可以调 */
  left: 50%;
  transform: translateX(-50%);
  color: #ffffff;
  background: #b8860b;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
  z-index: 2;
}


/* 药材图片：默认隐藏，悬停时淡入 */
.herb-list button .herb-image {
  opacity: 0;
  transition: opacity 0.3s ease;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 125%;
  height: auto;
  object-fit: cover;
  z-index: 1;
}

.herb-list button:hover .herb-image {
  opacity: 1;
}

/* 兼容旧选择器（仅作用于已加载的图片） */
.herb-image {
  display: block;
  margin-bottom: 10px;
}

.selected-herbs {
  width: 60%;
  height: 48%;
  position: relative;
  overflow: visible;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.selected-herbs__content {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 10px;
  box-sizing: border-box;
}

.selected-herbs::after {
  content: '';
  position: absolute;
  bottom: -10px;
  right: 10%;
  width: 0;
  height: 0;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-top: 10px solid #ccc;
}

.selected-herb-list {
  position: relative;
  width: 100%;
  height: auto;
  min-height: 200px;
}

.herb-ball {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #ba5f39;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: absolute;
  opacity: 0;
  animation: fall 1s forwards;
  text-align: center;
  padding: 4px;
  font-size: 12px;
  word-break: break-word;
  line-height: 1.1;
}

.herb-ball:hover {
  filter: brightness(0.8);
}

.herb-ball img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  margin-bottom: 10px;
}

@keyframes fall {
  0% {
    transform: translateY(-200px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.cauldron-btn {
  padding: 20px;
  border: none;
  background: transparent;
  cursor: pointer;
  width: 50%;
  display: inline-block;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}

.cauldron-btn:active {
  transform: scale(0.95);
}

.cauldron-btn:hover {
  filter: brightness(0.99);
}

.cauldron-btn img {
  width: 100%;
  height: auto;
  display: block;
}

@keyframes shake {
  0% { transform: rotate(0deg); }
  25% { transform: rotate(3deg); }
  50% { transform: rotate(-3deg); }
  75% { transform: rotate(3deg); }
  100% { transform: rotate(0deg); }
}

.cauldron-btn.shaking {
  animation: shake 0.5s ease-in-out 3;
}

.cauldron-wrapper {
  position: relative;
  display: inline-block;
}

.smoke {
  position: absolute;
  top: -10%;
  width: 30px;
  height: 30px;
  background: radial-gradient(circle, rgba(0, 0, 0, 0.5), transparent);
  border-radius: 50%;
  animation: smoke-rise 2s ease-out forwards;
  opacity: 0.6;
  z-index: 2;
}

.smoke1 {
  left: 15%;
  transform: translateX(-50%);
}

.smoke2 {
  left: 25%;
  transform: translateX(-50%) scale(0.9);
  animation-delay: 0.1s;
}

.smoke3 {
  left: 31%;
  transform: translateX(-50%) scale(1.1);
  animation-delay: 0.2s;
}

@keyframes smoke-rise {
  0% {
    transform: translate(-50%, 0) scale(1);
    opacity: 0.6;
  }
  100% {
    transform: translate(-50%, -80px) scale(1.5);
    opacity: 0;
  }
}

.cauldron-img-wrapper {
  position: relative;
  width: 100%;
  height: auto;
}

.cauldron-img-wrapper img {
  width: 100%;
  display: flex;
}

.flash {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: white;
  opacity: 0.8;
  z-index: 3;
  animation: flash-blink 0.5s ease-out 3;
  pointer-events: none;
}

@keyframes flash-blink {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.8; }
}

.result-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.result-modal {
  background: white;
  padding: 30px;
  border-radius: 10px;
  text-align: center;
  max-width: 400px;
  box-shadow: 0 0 10px rgba(0,0,0,0.3);
  animation: fadeIn 0.4s ease;
}

.result-modal h2 {
  margin-bottom: 10px;
  font-size: 20px;
}

.result-modal p {
  font-size: 16px;
  word-break: break-word;
}

.close-btn {
  margin-top: 20px;
  padding: 8px 20px;
  background-color: #ba5f39;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}

.result-section {
  text-align: left;
  max-height: 300px;
  overflow-y: auto;
}

.result-section h3 {
  margin-top: 10px;
  font-size: 16px;
  color: #ba5f39;
}

.result-section ul {
  padding-left: 20px;
  margin-bottom: 10px;
}

.result-section li {
  font-size: 14px;
  margin-bottom: 5px;
  color: #333;
}

.result-section a {
  color: #4CAF50;
  text-decoration: underline;
}

.result-section a:hover {
  color: #388e3c;
}

@media (prefers-color-scheme: dark) {
  .herb-game,
  .herb-game-herbs,
  .herb-submit {
    color: #f0f0f0;
  }

  .toggle-mode-btn,
  .categories button,
  .classifications button {
    background-color: #2a2a2a;
    border-color: #ba5f39;
    color: #f0f0f0;
  }

  .categories button.active,
  .classifications button.active {
    background-color: #ba5f39;
    color: #ffffff;
  }

  .herb-list button {
    color: #f0f0f0;
  }


  .selected-herbs {
    border: 1px solid #555;
  }

  .selected-herbs::after {
    border-top-color: #555;
  }


  .herb-ball {
    background-color: #ba5f39;
  }

  .smoke {
    background: #cccccc;
  }

  .result-modal-overlay {
    background-color: rgba(0, 0, 0, 0.7);
  }

  .result-modal {
    background-color: #2a2a2a;
    color: #f0f0f0;
    box-shadow: 0 0 10px rgba(0, 255, 0, 0.3);
  }

  .close-btn {
    background-color: #ba5f39;
    color: white;
  }
}

.pagination-controls {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.pagination-controls button {
  padding: 4px 8px;
  background-color: #ba5f39;
  color: white;
  font-size: 14px;
  font-weight: bold;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.pagination-info {
  font-size: 14px;
  font-weight: bold;
  color: #cccccc;
  padding: 0 6px;
}

.pagination-controls button:hover {
  background-color: #ba5f39;
  color: white;
}

.pagination-controls button:disabled {
  opacity: 0.5;
  cursor: default;
}

.submit-btn {
  padding: 12px 24px;
  background-color: #ba5f39;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 20px;
}

.process-images-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7); /* changed from light to dark overlay */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.process-images {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
.process-images img {
  width: auto;
  max-width: 80%;
  max-height: 80%;
  object-fit: contain;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}
</style>