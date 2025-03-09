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

      <!-- 分类导航栏 -->
      <div class="categories">
        <button
            v-for="cat in categories"
            :key="cat"
            @click="selectCategory(cat)"
            :class="{ active: cat === selectedCategory }">
          {{ cat }}
        </button>
      </div>

      <!-- 当前分类的药材列表 -->
      <div class="herb-list">
        <button
            v-for="herb in herbs"
            :key="herb.id"
            :class="{ selected: selectedHerbs.includes(herb.id) }"
            @click="toggleHerb(herb.id)">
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
            @click="selectPrescription(prescription.id)">
          {{ prescription.name }}
        </button>
      </div>

      <div v-if="selectedPrescriptionId" class="prescription-herbs">
        <h3>{{ $t('game.selectPrescriptionHerbs') }}</h3>

        <!-- 分类导航栏 -->
        <div class="categories">
          <button
              v-for="cat in categories"
              :key="cat"
              @click="selectCategory(cat)"
              :class="{ active: cat === selectedCategory }">
            {{ cat }}
          </button>
        </div>

        <div class="herb-list">
          <button
              v-for="herb in herbs"
              :key="herb.id"
              :class="{ selected: selectedPrescriptionHerbs.includes(herb.id) }"
              @click="togglePrescriptionHerb(herb.id)">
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
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
// 游戏相关 API
import { getFuzzyPrescription, checkHerbSelection } from '@/api/tcm/gameApi';
// 药材接口
import { getHerbCategories, getHerbsByCategory } from '@/api/tcm/herbwiki';
// 药方接口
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
    const prescriptionDetail = ref(null);
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    const loadPrescriptions = async () => {
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
    };

    onMounted(async () => {
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      await loadPrescriptions();
    });

    const switchMode = (mode) => {
      currentMode.value = mode;
      selectedHerbs.value = [];
      herbGameResult.value = null;
      selectedPrescriptionId.value = null;
      prescriptionDetail.value = null;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
    };

    const toggleHerb = (id) => {
      const index = selectedHerbs.value.indexOf(id);
      if (index >= 0) {
        selectedHerbs.value.splice(index, 1);
      } else {
        selectedHerbs.value.push(id);
      }
    };

    const submitHerbGame = async () => {
      if (selectedHerbs.value.length === 0) {
        alert('请选择至少一种药材');
        return;
      }
      const result = await getFuzzyPrescription(selectedHerbs.value, route.params.lang);
      herbGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    const selectPrescription = async (id) => {
      selectedPrescriptionId.value = id;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
      prescriptionDetail.value = await getPrescriptionDetail(id, route.params.lang);
    };

    const togglePrescriptionHerb = (id) => {
      const index = selectedPrescriptionHerbs.value.indexOf(id);
      if (index >= 0) {
        selectedPrescriptionHerbs.value.splice(index, 1);
      } else {
        selectedPrescriptionHerbs.value.push(id);
      }
    };

    const submitPrescriptionGame = async () => {
      if (!selectedPrescriptionId.value) {
        alert('请先选择一个药方');
        return;
      }
      if (selectedPrescriptionHerbs.value.length === 0) {
        alert('请选择至少一种药材');
        return;
      }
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


