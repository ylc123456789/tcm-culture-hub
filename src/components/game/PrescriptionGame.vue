<template>
  <div class="prescription-game">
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

      <!-- 同样提供切换分类/性味分类按钮 -->
      <button @click="toggleDisplayMode" class="toggle-mode-btn">
        {{ isClassificationMode ? $t('herbs.backToCategoryMode') : $t('herbs.enterClassificationMode') }}
      </button>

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
import { getPrescriptions } from '@/api/tcm/prewiki.js';
import { checkHerbSelection } from '@/api/tcm/gameApi.js';

export default {
  name: 'PrescriptionGame',
  props: {
    lang: {
      type: String,
      default: 'zh'
    }
  },
  setup(props) {
    const route = useRoute();

    const prescriptions = ref([]);
    const selectedPrescriptionId = ref(null);
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    // 原有分类相关数据
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    // classification 相关
    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    const loadGameData = async () => {
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      prescriptions.value = await getPrescriptions(route.params.lang);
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
      prescriptionGameResult.value = null;
    };

    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
    };

    const selectClassification = async (classf) => {
      selectedClassification.value = classf;
      herbs.value = await getHerbsByClassification(classf, route.params.lang);
    };

    const selectPrescription = (id) => {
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
      const result = await checkHerbSelection(
          selectedPrescriptionId.value,
          selectedPrescriptionHerbs.value,
          route.params.lang
      );
      prescriptionGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    onMounted(loadGameData);

    watch(() => route.params.lang, async () => {
      if (!isClassificationMode.value) {
        await loadGameData();
      } else {
        await loadClassificationData();
      }
      if (prescriptionGameResult.value && selectedPrescriptionId.value && selectedPrescriptionHerbs.value.length > 0) {
        await submitPrescriptionGame();
      }
    });

    return {
      prescriptions,
      selectedPrescriptionId,
      selectPrescription,
      selectedPrescriptionHerbs,
      togglePrescriptionHerb,
      submitPrescriptionGame,
      prescriptionGameResult,
      categories,
      selectedCategory,
      herbs,
      isClassificationMode,
      classifications,
      selectedClassification,
      toggleDisplayMode,
      selectCategory,
      selectClassification
    };
  }
};
</script>

<style scoped>
.prescription-game {
  padding: 20px;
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
