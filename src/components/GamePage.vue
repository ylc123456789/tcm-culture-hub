<template>
  <div class="game-page">
    <h1>{{ $t('game.title') }}</h1>

    <!-- 模式切换（原有功能） -->
    <div class="mode-tabs">
      <button :class="{ active: currentMode === 'herb' }" @click="switchMode('herb')">
        {{ $t('game.herbMode') }}
      </button>
      <button :class="{ active: currentMode === 'prescription' }" @click="switchMode('prescription')">
        {{ $t('game.prescriptionMode') }}
      </button>
    </div>

    <!-- 模式一：药材选择模式 -->
    <div v-if="currentMode === 'herb'" class="herb-game">
      <h2>{{ $t('game.selectHerb') }}</h2>

      <!-- 新增：切换分类 / 性味分类的按钮 -->
      <button @click="toggleDisplayMode" class="toggle-mode-btn">
        {{ isClassificationMode ? $t('herbs.backToCategoryMode') : $t('herbs.enterClassificationMode') }}
      </button>

      <!-- 当处于“性味分类模式”时，显示 classifications -->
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
      <!-- 否则显示原先的 categories -->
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

      <!-- 药材列表（与之前相同） -->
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

    <!-- 模式二：药方选择模式 -->
    <div v-if="currentMode === 'prescription'" class="prescription-game">
      <h2>{{ $t('game.selectPrescription') }}</h2>

      <div class="prescription-list">
        <button
            v-for="prescription in prescriptions"
            :key="prescription.id"
            :class="{ active: prescription.id === selectedPrescriptionId }"
            @click="selectPrescription(prescription.id)"
        >
          {{ prescription.name }}
        </button>
      </div>

      <div v-if="selectedPrescriptionId" class="prescription-herbs">
        <h3>{{ $t('game.selectPrescriptionHerbs') }}</h3>

        <!-- 新增：同样可以放置一个切换按钮，如果你希望在药方模式下也能切换分类 -->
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

        <div class="herb-list">
          <button
              v-for="herb in herbs"
              :key="herb.id"
              :class="{ selected: selectedPrescriptionHerbs.includes(herb.id) }"
              @click="togglePrescriptionHerb(herb.id)"
          >
            {{ herb.name }}
          </button>
        </div>

        <button @click="submitPrescriptionGame">{{ $t('game.submit') }}</button>
        <div v-if="prescriptionGameResult" class="result">
          <p>{{ $t('game.result') }}: {{ prescriptionGameResult }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';

// 这里需要引入 getHerbClassifications、getHerbsByClassification
import {
  getHerbCategories,
  getHerbsByCategory,
  getHerbClassifications,
  getHerbsByClassification
} from '@/api/tcm/herbwiki';
import {
  getFuzzyPrescription,
  checkHerbSelection
} from '@/api/tcm/gameApi';
import {
  getPrescriptions
} from '@/api/tcm/prewiki';

export default {
  name: 'GamePage',
  setup() {
    const route = useRoute();
    const currentMode = ref('herb');

    // 原有 category 相关
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    // 新增：classification 相关
    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    // herb 模式相关
    const selectedHerbs = ref([]);
    const herbGameResult = ref(null);

    // prescription 模式相关
    const prescriptions = ref([]);
    const selectedPrescriptionId = ref(null);
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    // 初始化：默认加载 category 数据 + prescription 数据
    const loadGameData = async () => {
      // 先按“分类”加载
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      // 加载药方列表
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    // 新增：加载 classification 数据
    const loadClassificationData = async () => {
      classifications.value = await getHerbClassifications(route.params.lang);
      if (classifications.value.length > 0) {
        await selectClassification(classifications.value[0]);
      }
    };

    // 切换展示模式（分类 / 性味）
    const toggleDisplayMode = async () => {
      isClassificationMode.value = !isClassificationMode.value;
      if (isClassificationMode.value) {
        // 切换到“性味分类”模式时，加载 classification
        await loadClassificationData();
      } else {
        // 切回“按分类”模式时，使用已有 categories
        if (categories.value.length > 0) {
          await selectCategory(categories.value[0]);
        }
      }
      // 切换后清空已有结果（可选）
      herbGameResult.value = null;
      prescriptionGameResult.value = null;
    };

    // 选择分类
    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
    };

    // 选择性味分类
    const selectClassification = async (classf) => {
      selectedClassification.value = classf;
      herbs.value = await getHerbsByClassification(classf, route.params.lang);
    };

    onMounted(loadGameData);

    // 当切换语言时，重新加载数据并重新提交已有选择
    watch(() => route.params.lang, async () => {
      if (!isClassificationMode.value) {
        // 按分类模式重新加载
        await loadGameData();
      } else {
        // 按性味模式重新加载
        await loadClassificationData();
      }
      // 若已有结果，重新检查
      if (herbGameResult.value && selectedHerbs.value.length > 0) {
        await submitHerbGame();
      }
      if (prescriptionGameResult.value && selectedPrescriptionId.value && selectedPrescriptionHerbs.value.length > 0) {
        await submitPrescriptionGame();
      }
    });

    // 切换游戏模式（原有功能）
    const switchMode = (mode) => {
      currentMode.value = mode;
      // 清空已有选择/结果，避免混淆
      selectedHerbs.value = [];
      herbGameResult.value = null;
      selectedPrescriptionId.value = null;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
    };

    // 以下部分为“选择药材模式”的原有功能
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
      console.log("调用 getFuzzyPrescription，当前语言:", route.params.lang);
      const result = await getFuzzyPrescription(selectedHerbs.value, route.params.lang);
      herbGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    // 以下部分为“选择药方模式”的原有功能
    const selectPrescription = async (id) => {
      selectedPrescriptionId.value = id;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
    };
    const togglePrescriptionHerb = (id) => {
      if (selectedPrescriptionHerbs.value.includes(id)) {
        selectedPrescriptionHerbs.value = selectedPrescriptionHerbs.value.filter(herbId => herbId !== id);
      } else {
        selectedPrescriptionHerbs.value.push(id);
      }
    };
    const submitPrescriptionGame = async () => {
      if (!selectedPrescriptionId.value) {
        alert("请先选择一个药方");
        return;
      }
      if (selectedPrescriptionHerbs.value.length === 0) {
        alert("请选择至少一种药材");
        return;
      }
      console.log("调用 checkHerbSelection，当前语言:", route.params.lang);
      const result = await checkHerbSelection(
          selectedPrescriptionId.value,
          selectedPrescriptionHerbs.value,
          route.params.lang
      );
      prescriptionGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    return {
      currentMode,
      switchMode,

      // 原有
      categories,
      selectedCategory,
      selectCategory,
      herbs,
      selectedHerbs,
      toggleHerb,
      submitHerbGame,
      herbGameResult,

      // 新增
      isClassificationMode,
      classifications,
      selectedClassification,
      selectClassification,
      toggleDisplayMode,

      // 药方
      prescriptions,
      selectedPrescriptionId,
      selectPrescription,
      selectedPrescriptionHerbs,
      togglePrescriptionHerb,
      submitPrescriptionGame,
      prescriptionGameResult
    };
  }
};
</script>

<style scoped>
.game-page {
  padding: 20px;
}
.mode-tabs {
  margin-bottom: 20px;
}
.mode-tabs button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
.mode-tabs button.active {
  background-color: #4CAF50;
  color: white;
}

/* 新增的切换按钮（与上面风格保持一致） */
.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

/* 分类区域 */
.categories, .classifications {
  display: flex;
  flex-wrap: wrap; /* 关键属性：允许自动换行 */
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

.prescription-list {
  margin-bottom: 20px;
}
.prescription-list button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
.prescription-list button.active {
  background-color: #4CAF50;
  color: white;
}

.result {
  margin-top: 20px;
  font-weight: bold;
}
</style>
