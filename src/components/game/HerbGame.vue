<template>
  <div class="herb-game">
    <h2>{{ $t('game.selectHerb') }}</h2>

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

    <button @click="submitHerbGame">{{ $t('game.submit') }}</button>
    <div v-if="herbGameResult" class="result">
      <p>{{ $t('game.result') }}: {{ herbGameResult }}</p>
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

export default {
  name: 'HerbGame',
  props: {
    lang: {
      type: String,
      default: 'zh'
    }
  },
  setup(props) {
    const route = useRoute();

    // 原有 category 相关
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    // classification 相关
    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    // 游戏结果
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
      // 切换后清空结果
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
      if (selectedHerbs.value.includes(id)) {
        selectedHerbs.value = selectedHerbs.value.filter(herbId => herbId !== id);
      } else {
        selectedHerbs.value.push(id);
      }
    };

    const submitHerbGame = async () => {
      if (selectedHerbs.value.length === 0) {
        alert("请选择至少一种药材");
        return;
      }
      const result = await getFuzzyPrescription(selectedHerbs.value, route.params.lang);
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
      submitHerbGame,
      herbGameResult
    };
  }
};
</script>

<style scoped>
.herb-game {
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
.herb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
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
.result {
  margin-top: 20px;
  font-weight: bold;
}
</style>
