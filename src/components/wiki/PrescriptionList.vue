<template>
  <div class="prescription-list">
    <h1>{{ $t('prescriptions.title') }}</h1>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <input
          type="text"
          v-model="searchQuery"
          :placeholder="$t('prescriptions.searchPlaceholder')"
          class="search-input"
      />
      <button @click="searchPrescriptions" class="search-btn">
        {{ $t('prescriptions.searchButton') }}
      </button>
    </div>

    <!-- 药方列表 -->
    <div class="prescription-grid">
      <div
          v-for="prescription in prescriptionsToShow"
          :key="prescription.id"
          @click="viewDetail(prescription.id)"
          class="prescription-item"
      >
        {{ prescription.name }}
      </div>
    </div>

    <p v-if="searchPerformed && prescriptionsToShow.length === 0">
      {{ $t('prescriptions.noResults') }}
    </p>
    <ChatBot />
  </div>
</template>

<script>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getPrescriptions, searchPrescriptionsByName } from '@/api/tcm/prewiki.js';
import ChatBot from "@/components/AI/ChatBot.vue";

export default {
  components: {ChatBot},
  setup() {
    const route = useRoute();
    const router = useRouter();
    const prescriptions = ref([]);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);

    // 加载所有药方数据
    const loadPrescriptions = async () => {
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      await loadPrescriptions();
    });

    // 搜索药方
    const searchPrescriptions = async () => {
      if (!searchQuery.value.trim()) {
        searchResults.value = [];
        searchPerformed.value = false;
        return;
      }
      searchResults.value = await searchPrescriptionsByName(searchQuery.value, route.params.lang);
      searchPerformed.value = true;
    };

    // 查看药方详情
    const viewDetail = (id) => {
      router.push(`/${route.params.lang}/prescriptions/${id}`);
    };

    onMounted(loadPrescriptions);

    // 根据是否搜索决定显示搜索结果还是所有药方
    const prescriptionsToShow = computed(() => {
      return searchPerformed.value ? searchResults.value : prescriptions.value;
    });

    return {
      searchQuery,
      searchPerformed,
      searchPrescriptions,
      viewDetail,
      prescriptionsToShow,
      route
    };
  }
};
</script>

<style scoped>
.prescription-list {
  padding: 20px;
}

.search-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.search-btn {
  padding: 8px 15px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.prescription-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.prescription-item {
  padding: 6px 12px;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
</style>