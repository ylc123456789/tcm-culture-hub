<template>
  <div class="herb-game">
    <div class="herb-game-herbs">

      <!-- 切换分类 / 性味模式按钮 -->
      <button @click="toggleDisplayMode" class="toggle-mode-btn">
        {{ isClassificationMode
          ? $t('herbs.backToCategoryMode')
          : $t('herbs.enterClassificationMode') }}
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
        <div v-if="showSmoke" class="smoke smoke1"></div>
        <div v-if="showSmoke" class="smoke smoke2"></div>
        <div v-if="showSmoke" class="smoke smoke3"></div>

        <button
            @click="submitHerbGame"
            :class="['cauldron-btn', { shaking: isShaking }]"
        >
          <div class="cauldron-img-wrapper">
            <img
                src="/cauldron.png"
                :alt="$t('game.cauldronAlt')"
            />
            <div v-if="showFlash" class="flash"></div>
          </div>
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
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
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
  const row = Math.floor(index / 3);
  const col = index % 3;
  const gap = 20;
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
    };

    const selectClassification = async (classf) => {
      selectedClassification.value = classf;
      herbs.value = await getHerbsByClassification(classf, route.params.lang);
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

      setTimeout(() => {
        isShaking.value = false;
        showSmoke.value = false;
        showFlash.value = false;

        herbGameResult.value = result;
        showResultModal.value = true;
      }, 2000);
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
      route
    };
  }
};
</script>


<style scoped>
@import "../../assets/css/component.css";
.herb-game {
  height: 90%;
  display: flex;
  flex-direction: row; /* 改为横向排列 */
}

.herb-game-herbs {
  width: 70%;
  padding: 20px;
}

.herb-submit {
  width: 30%;
  padding: 20px;
}

.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.categories, .classifications {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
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

.herb-list button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
  height: 30%;
}

.herb-list button.selected {
  background-color: #4CAF50;
  color: white;
}


.herb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 10px;
  height: 90%;
  overflow-y: auto; /* 允许纵向滚动 */
  padding: 10px;
}

.herb-list button {
  padding: 10px;
  border: none;
  box-shadow: 0 0 0 1px #d3d3d3, 0 0 0 4px #e0e0e0; /* 两层浅色灰线 */
  cursor: pointer;
  width: 12%;  /* 增大宽度以适应图片和文本 */
  text-align: center;
  margin-bottom: 10px;
  box-sizing: border-box;
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.herb-list button:hover {
  box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50; /* 鼠标悬停时变成绿色 */
}

.herb-image {
  width: 90%;
  height: 70%;
  object-fit: cover;
  margin-bottom: 10px; /* 给图片和文字之间加些间隔 */
}

.herb-list button.selected {
  background-color: #4CAF50;
  color: white;
}

.selected-herbs {
  width: 90%;
  height: 60%;
  position: relative;
  overflow: visible; /* 允许伪元素显示在外面 */
  border: 1px solid #ccc; /* 添加边框 */
  border-radius: 8px;      /* 圆角 */
  /* 不在这里加 padding 和滚动条 */
}

.selected-herbs__content {
  width: 100%;
  height: 100%;
  overflow-y: auto; /* 内部滚动 */
  padding: 10px;    /* 内边距保证内容不贴边 */
  box-sizing: border-box;
}

/* 调整伪元素位置，让它紧贴容器外侧 */
.selected-herbs::after {
  content: '';
  position: absolute;
  bottom: -10px;   /* 紧贴容器下方 */
  left: 20%;
  width: 0;
  height: 0;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-top: 10px solid #ccc; /* 使用边框色 */
}

.selected-herb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  align-items: flex-start;
  position: relative;
}

.herb-ball {
  width: 80px;
  height: 80px;
  border-radius: 50%; /* 药材为圆形 */
  background-color: #4CAF50;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: absolute;
  opacity: 0; /* 初始设置透明 */
  animation: fall 1s forwards; /* 药材掉落的动画 */

  text-align: center; /* 文字居中 */
  padding: 4px; /* 防止文字太贴边 */
  font-size: 12px; /* 控制字体大小 */
  word-break: break-word; /* 长单词换行 */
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
    transform: translateY(-200px); /* 从顶部掉下 */
    opacity: 0;
  }
  100% {
    transform: translateY(0); /* 到达最终位置 */
    opacity: 1;
  }
}

.cauldron-btn {
  padding: 20px;
  border: none;
  background: transparent; /* 👈 彻底透明背景 */
  cursor: pointer;
  width: 50%;
  display: inline-block;
  outline: none;
  -webkit-tap-highlight-color: transparent; /* 👈 取消点击时手机上高亮灰色 */
  background-color: transparent; /* 再保险一层，彻底清除背景色 */
}

.cauldron-btn:active {
  transform: scale(0.95);
  background: transparent; /* 👈 取消active状态背景色 */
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

/* 三团烟雾的位置偏移一点点 */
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

/* 改动的重点：让闪光只覆盖图片本身 */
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
  border-radius: 0; /* 不再是椭圆，随图片形状 */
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
  background-color: rgba(0, 0, 0, 0.5); /* 背景遮罩 */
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
  background-color: #4CAF50;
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
  color: #4CAF50;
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
  .result-section li {
    color: #ccc;
  }
}

@media (prefers-color-scheme: dark) {
  .herb-game,
  .herb-game-herbs,
  .herb-submit {
    background-color: #1e1e1e;
    color: #f0f0f0;
  }

  .toggle-mode-btn,
  .categories button,
  .classifications button {
    background-color: #2a2a2a;
    border-color: #4CAF50;
    color: #f0f0f0;
  }

  .categories button.active,
  .classifications button.active {
    background-color: #4CAF50;
    color: #ffffff;
  }

  .herb-list button {
    background-color: #2a2a2a;
    box-shadow: 0 0 0 1px #555, 0 0 0 4px #333;
    color: #f0f0f0;
  }

  .herb-list button.selected {
    background-color: #4CAF50;
    color: #fff;
  }

  .selected-herbs {
    border: 1px solid #555;
  }

  .selected-herbs::after {
    border-top-color: #555; /* 深色边框颜色 */
  }

  .herb-list button:hover {
    box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50;
  }

  .herb-ball {
    background-color: #388e3c;
  }
  .result-modal-overlay {
    background-color: rgba(0, 0, 0, 0.7); /* 更深的遮罩颜色 */
  }

  .result-modal {
    background-color: #2a2a2a;
    color: #f0f0f0;
    box-shadow: 0 0 10px rgba(0, 255, 0, 0.3); /* 绿色高亮边缘可选 */
  }

  .close-btn {
    background-color: #4CAF50;
    color: white;
  }

  .smoke{
    background: #cccccc;
  }

}
</style>
