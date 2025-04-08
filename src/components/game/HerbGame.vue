<template>
  <div class="herb-game">
    <div class="herb-game-herbs">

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
          <img :src="herb.image" alt="药材图片" class="herb-image" />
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
                :key="herb"
                class="herb-ball"
                :style="getHerbStyle(index)"
                @click="removeHerb(herb)"
            >
              <span>{{ herbs.find(h => h.id === herb).name }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 炉子按钮 -->
      <button @click="submitHerbGame" class="cauldron-btn">
        <img src="/cauldron.png" alt="Cauldron" />
      </button>

      <!-- 游戏结果 -->
      <div v-if="herbGameResult" class="result">
        <p>{{ $t('game.result') }}: {{ herbGameResult }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  getHerbCategories,
  getHerbsByCategory,
  getHerbClassifications,
  getHerbsByClassification
} from '@/api/tcm/herbwiki.js';
import { getFuzzyPrescription } from '@/api/tcm/gameApi.js';


// 动态生成药材的样式，避免重叠并按顺序排列
const getHerbStyle = (index) => {
  const row = Math.floor(index / 3); // 每行显示三个药材
  const col = index % 3; // 每列一个药材
  const gap = 20; // 每个药材之间的间隔

  return {
    top: `${row * (80 + gap)}px`, // 控制药材的上下位置
    left: `${col * (80 + gap)}px`, // 控制药材的左右位置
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
    const route = useRoute();

    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    const selectedHerbs = ref([]);
    const herbGameResult = ref(null);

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
      } else {
        if (categories.value.length > 0) {
          await selectCategory(categories.value[0]);
        }
      }
      herbGameResult.value = null;
    };

    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
      console.log(herbs.value)
    };

    const selectClassification = async (classf) => {
      selectedClassification.value = classf;
      herbs.value = await getHerbsByClassification(classf, route.params.lang);
      console.log(herbs.value)
    };

    const toggleHerb = (id) => {
      if (selectedHerbs.value.includes(id)) {
        selectedHerbs.value = selectedHerbs.value.filter(herbId => herbId !== id);
      } else {
        selectedHerbs.value.push(id);
      }
    };

    const removeHerb = (id) => {
      selectedHerbs.value = selectedHerbs.value.filter(h => h !== id);
    };

    const submitHerbGame = async () => {
      if (selectedHerbs.value.length === 0) {
        alert("请选择至少一种药材");
        return;
      }
      const result = await getFuzzyPrescription(selectedHerbs.value, route.params.lang);
      console.log(result);
      herbGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    onMounted(loadGameData);

    watch(() => route.params.lang, async () => {
      if (!isClassificationMode.value) {
        await loadGameData();
      } else {
        await loadClassificationData();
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
      getHerbStyle
    };
  }
};
</script>

<style scoped>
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
.result {
  margin-top: 20px;
  font-weight: bold;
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
  background: none;
  cursor: pointer;
  width: 50%;
}

.cauldron-btn:hover {
  filter: brightness(0.8);
}

.cauldron-btn img {
  width: 100%;
  height: auto;
  display: block;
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

  .result {
    color: #f0f0f0;
  }
}
</style>
