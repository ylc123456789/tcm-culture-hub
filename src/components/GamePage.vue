<template>
  <div class="game-page">
    <h1>{{ $t('game.title') }}</h1>

    <!-- 模式切换 -->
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

      <!-- 分类导航 -->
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

        <!-- 分类导航 -->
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
import { getFuzzyPrescription, checkHerbSelection } from '@/api/tcm/gameApi';
import { getHerbCategories, getHerbsByCategory } from '@/api/tcm/herbwiki';
import { getPrescriptions, getPrescriptionDetail } from '@/api/tcm/prewiki';

export default {
  name: 'GamePage',
  setup() {
    const route = useRoute();
    const currentMode = ref('herb');

    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const selectedHerbs = ref([]);
    const herbGameResult = ref(null);

    const prescriptions = ref([]);
    const selectedPrescriptionId = ref(null);
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    const loadGameData = async () => {
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
    };

    onMounted(loadGameData);

    // 当切换语言时，重新加载数据并重新提交已有选择
    watch(() => route.params.lang, async () => {
      await loadGameData();
      // 如果 herb 模式下已提交且有选择，则重新请求 herb 游戏结果
      if (herbGameResult.value && selectedHerbs.value.length > 0) {
        await submitHerbGame();
      }
      // 如果 prescription 模式下已提交且有选择，则重新请求 prescription 游戏结果
      if (prescriptionGameResult.value && selectedPrescriptionId.value && selectedPrescriptionHerbs.value.length > 0) {
        await submitPrescriptionGame();
      }
    });

    const switchMode = (mode) => {
      currentMode.value = mode;
      selectedHerbs.value = [];
      herbGameResult.value = null;
      selectedPrescriptionId.value = null;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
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
      console.log("调用 getFuzzyPrescription，当前语言:", route.params.lang);
      const result = await getFuzzyPrescription(selectedHerbs.value, route.params.lang);
      herbGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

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
      const result = await checkHerbSelection(selectedPrescriptionId.value, selectedPrescriptionHerbs.value, route.params.lang);
      prescriptionGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    return {
      currentMode,
      categories,
      selectedCategory,
      herbs,
      selectedHerbs,
      herbGameResult,
      toggleHerb,
      submitHerbGame,
      prescriptions,
      selectedPrescriptionId,
      selectedPrescriptionHerbs,
      prescriptionGameResult,
      selectPrescription,
      togglePrescriptionHerb,
      submitPrescriptionGame,
      switchMode,
      selectCategory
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
.categories {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.categories button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
.categories button.active {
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
