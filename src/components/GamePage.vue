<template>
  <div class="game-page">
    <h1>中药小游戏</h1>
    <!-- 模式切换 -->
    <div class="mode-tabs">
      <button :class="{ active: currentMode === 'herb' }" @click="switchMode('herb')">
        药材选择模式
      </button>
      <button :class="{ active: currentMode === 'prescription' }" @click="switchMode('prescription')">
        药方选择模式
      </button>
    </div>

    <!-- 模式一：药材选择模式 -->
    <div v-if="currentMode === 'herb'" class="herb-game">
      <h2>请选择药材</h2>
      <!-- 分类导航栏，与 HerbList 页面类似 -->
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
      <button @click="submitHerbGame">提交选择</button>
      <div v-if="herbGameResult" class="result">
        <p>结果：{{ herbGameResult }}</p>
      </div>
    </div>

    <!-- 模式二：药方选择模式 -->
    <div v-if="currentMode === 'prescription'" class="prescription-game">
      <h2>请选择一个药方</h2>
      <div class="prescription-list">
        <button
            v-for="prescription in prescriptions"
            :key="prescription.id"
            :class="{ active: prescription.id === selectedPrescriptionId }"
            @click="selectPrescription(prescription.id)">
          {{ prescription.name }}
        </button>
      </div>

      <!-- 选择了药方后显示药材选择区域 -->
      <div v-if="selectedPrescriptionId" class="prescription-herbs">
        <h3>请按照药方要求选择药材</h3>
        <!-- 模式二也增加药材分类导航栏 -->
        <div class="categories">
          <button
              v-for="cat in categories"
              :key="cat"
              @click="selectCategory(cat)"
              :class="{ active: cat === selectedCategory }">
            {{ cat }}
          </button>
        </div>
        <!-- 显示当前分类下的药材列表 -->
        <div class="herb-list">
          <button
              v-for="herb in herbs"
              :key="herb.id"
              :class="{ selected: selectedPrescriptionHerbs.includes(herb.id) }"
              @click="togglePrescriptionHerb(herb.id)">
            {{ herb.name }}
          </button>
        </div>
        <button @click="submitPrescriptionGame">提交选择</button>
        <div v-if="prescriptionGameResult" class="result">
          <p>结果：{{ prescriptionGameResult }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
// 游戏相关 API（mode1：模糊药方匹配；mode2：检查药材选择是否正确）
import { getFuzzyPrescription, checkHerbSelection } from '@/api/tcm/gameApi';
// 药材接口：获取分类和药材列表（复用药材百科中的接口）
import { getHerbCategories, getHerbsByCategory } from '@/api/tcm/herbwiki';
// 药方接口（你已有的药方 API）
import { getPrescriptions, getPrescriptionDetail } from '@/api/tcm/prewiki';

export default {
  name: 'GamePage',
  setup() {
    // 当前模式：'herb'（药材选择）或 'prescription'（药方选择）
    const currentMode = ref('herb');

    // 公共药材分类和列表（两个模式均使用同一套分类数据）
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]); // 当前选中分类下的药材列表

    // 模式一：药材选择（用于模糊匹配药方）
    const selectedHerbs = ref([]);
    const herbGameResult = ref(null);

    // 模式二：药方选择模式的数据
    const prescriptions = ref([]);
    const selectedPrescriptionId = ref(null);
    const prescriptionDetail = ref(null); // 药方详情（包含标准药材列表等信息）
    const selectedPrescriptionHerbs = ref([]);
    const prescriptionGameResult = ref(null);

    // 加载药方列表
    const loadPrescriptions = async () => {
      prescriptions.value = await getPrescriptions();
    };

    // 选择分类并加载对应药材（与 HerbList 页面逻辑一致）
    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category);
    };

    onMounted(async () => {
      // 加载药材分类，并默认选择第一个分类
      categories.value = await getHerbCategories();
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
      // 加载药方列表
      await loadPrescriptions();
    });

    // 模式切换时重置相关数据（注意：公共分类数据保持不变）
    const switchMode = (mode) => {
      currentMode.value = mode;
      // 模式一重置
      selectedHerbs.value = [];
      herbGameResult.value = null;
      // 模式二重置
      selectedPrescriptionId.value = null;
      prescriptionDetail.value = null;
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
    };

    // 模式一：药材选择操作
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
        alert('请至少选择一种药材');
        return;
      }
      const result = await getFuzzyPrescription(selectedHerbs.value);
      herbGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    // 模式二：药方选择操作
    const selectPrescription = async (id) => {
      selectedPrescriptionId.value = id;
      // 每次选择药方后重置该模式下药材选择和结果（但公共分类数据不重置）
      selectedPrescriptionHerbs.value = [];
      prescriptionGameResult.value = null;
      prescriptionDetail.value = await getPrescriptionDetail(id);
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
        alert('请至少选择一种药材');
        return;
      }
      const result = await checkHerbSelection(selectedPrescriptionId.value, selectedPrescriptionHerbs.value);
      prescriptionGameResult.value = result.error ? result.error : JSON.stringify(result);
    };

    return {
      currentMode,
      // 公共分类和药材数据
      categories,
      selectedCategory,
      herbs,
      // 模式一数据
      selectedHerbs,
      herbGameResult,
      toggleHerb,
      submitHerbGame,
      // 模式二数据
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


