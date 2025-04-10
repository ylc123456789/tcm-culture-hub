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

      <!-- 切换分类/性味模式按钮 -->
      <button @click="toggleDisplayMode" class="toggle-mode-btn">
        {{ isClassificationMode
          ? $t('herbs.backToCategoryMode')
          : $t('herbs.enterClassificationMode') }}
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

      <button @click="submitPrescriptionGame" class="submit-btn">
        {{ $t('game.submit') }}
      </button>

      <!-- 结构化结果展示 -->
      <div v-if="prescriptionGameResult" class="result">
        <!-- 后端错误 -->
        <p v-if="prescriptionGameResult.error" class="error">
          {{ prescriptionGameResult.error }}
        </p>
        <!-- 正常结果 -->
        <template v-else>
          <h3>{{ $t('game.extraHerbs') }}</h3>
          <ul>
            <li v-if="extraNames.length === 0">{{ $t('game.none') }}</li>
            <li v-for="(name, idx) in extraNames" :key="'e-'+idx">{{ name }}</li>
          </ul>

          <h3>{{ $t('game.lackHerbs') }}</h3>
          <ul>
            <li v-if="lackNames.length === 0">{{ $t('game.none') }}</li>
            <li v-for="(name, idx) in lackNames" :key="'l-'+idx">{{ name }}</li>
          </ul>

          <h3>{{ $t('game.result') }}</h3>
          <p>
            {{ prescriptionGameResult.result === 'failure'
              ? $t('game.matchFailure')
              : $t('game.matchSuccess') }}
          </p>

          <p class="detail">{{ prescriptionGameResult.message }}</p>
        </template>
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
  setup() {
    const { t } = useI18n();
    const route = useRoute();

    const prescriptions = ref([]);
    const selectedPrescriptionId = ref(null);
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const isClassificationMode = ref(false);
    const classifications = ref([]);
    const selectedClassification = ref('');

    const extraNames = computed(() => {
      const msg = prescriptionGameResult.value?.message || '';
      const matches = [...msg.matchAll(/{\s*([^}]*)\s*}/g)].map(m => m[1]);
      if (!matches[0]) return [];
      return matches[0]
          .split(/'\s*,\s*'/)
          .map(s => s.replace(/'/g, '').trim());
    });

    const lackNames = computed(() => {
      const msg = prescriptionGameResult.value?.message || '';
      const matches = [...msg.matchAll(/{\s*([^}]*)\s*}/g)].map(m => m[1]);
      if (!matches[1]) return [];
      return matches[1]
          .split(/'\s*,\s*'/)
          .map(s => s.replace(/'/g, '').trim());
    });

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
      } else if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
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
      const idx = selectedPrescriptionHerbs.value.indexOf(id);
      if (idx > -1) {
        selectedPrescriptionHerbs.value.splice(idx, 1);
      } else {
        selectedPrescriptionHerbs.value.push(id);
      }
    };

    const submitPrescriptionGame = async () => {
      if (!selectedPrescriptionId.value) {
        alert(t('game.alertSelectPrescription'));
        return;
      }
      if (selectedPrescriptionHerbs.value.length === 0) {
        alert(t('game.alertSelectHerb'));
        return;
      }
      const result = await checkHerbSelection(
          selectedPrescriptionId.value,
          selectedPrescriptionHerbs.value,
          route.params.lang
      );
      if (result.error) {
        prescriptionGameResult.value = { error: result.error };
      } else {
        prescriptionGameResult.value = {
          extra: result.extra || [],
          lack: result.lack || [],
          message: result.message,
          result: result.result
        };
      }
    };

    onMounted(loadGameData);

    watch(
        () => route.params.lang,
        async () => {
          if (!isClassificationMode.value) {
            await loadGameData();
          } else {
            await loadClassificationData();
          }
          if (
              prescriptionGameResult.value &&
              selectedPrescriptionId.value &&
              selectedPrescriptionHerbs.value.length > 0
          ) {
            await submitPrescriptionGame();
          }
        }
    );

    return {
      t,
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
      selectClassification,
      extraNames,
      lackNames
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
.categories,
.classifications {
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
.submit-btn {
  margin-top: 10px;
  padding: 8px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.result {
  margin-top: 20px;
  text-align: left;
}
.result h3 {
  margin: 10px 0 5px;
  color: #4CAF50;
}
.result ul {
  padding-left: 20px;
  margin-bottom: 10px;
}
.result li {
  margin-bottom: 4px;
}
.error {
  color: #f44336;
  font-weight: bold;
}
.detail {
  font-size: 0.9em;
  color: #666;
}

/* 夜间模式适配 */
@media (prefers-color-scheme: dark) {
  .prescription-game,
  .prescription-list button,
  .toggle-mode-btn,
  .categories button,
  .classifications button,
  .herb-list button,
  .submit-btn {
    background-color: #2a2a2a;
    color: #f0f0f0;
    border-color: #4CAF50;
  }
  .prescription-list button.active,
  .categories button.active,
  .classifications button.active,
  .submit-btn {
    background-color: #4CAF50;
    color: #fff;
  }
  .result h3 {
    color: #8BC34A;
  }
  .result li {
    color: #ccc;
  }
  .detail {
    color: #aaa;
  }
}
</style>
