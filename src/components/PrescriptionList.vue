<template>
  <div class="prescription-list">
    <h1>{{ $t('prescriptions.title') }}</h1>

    <!-- 搜索模式切换按钮 -->
    <button @click="toggleSearchMode" class="toggle-mode-btn">
      {{ isSearchMode ? $t('prescriptions.backToCategory') : $t('prescriptions.enterSearchMode') }}
    </button>

    <!-- 搜索模式 -->
    <div v-if="isSearchMode" class="search-mode">
      <input
          type="text"
          v-model="searchQuery"
          :placeholder="$t('prescriptions.searchPlaceholder')"
          class="search-input"
      />
      <button @click="searchPrescriptions" class="search-btn">
        {{ $t('prescriptions.searchButton') }}
      </button>

      <!-- 搜索结果 -->
      <ul v-if="searchResults.length > 0">
        <li v-for="prescription in searchResults" :key="prescription.id">
          <router-link :to="`/${$route.params.lang}/prescriptions/${prescription.id}`">
            {{ prescription.name }}
          </router-link>
        </li>
      </ul>
      <p v-else-if="searchPerformed">{{ $t('prescriptions.noResults') }}</p>
    </div>

    <!-- 普通模式 -->
    <div v-else>
      <ul>
        <li v-for="prescription in prescriptions" :key="prescription.id">
          <router-link :to="`/${$route.params.lang}/prescriptions/${prescription.id}`">
            {{ prescription.name }}
          </router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getPrescriptions, searchPrescriptionsByName } from '@/api/tcm/prewiki';

export default {
  setup() {
    const route = useRoute();
    const prescriptions = ref([]);

    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);

    // 加载方剂数据
    const loadPrescriptions = async () => {
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      await loadPrescriptions();
    });

    // 切换搜索模式
    const toggleSearchMode = () => {
      isSearchMode.value = !isSearchMode.value;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
    };

    // 搜索方剂
    const searchPrescriptions = async () => {
      if (!searchQuery.value.trim()) return;
      searchResults.value = await searchPrescriptionsByName(searchQuery.value, route.params.lang);
      searchPerformed.value = true;
    };

    onMounted(loadPrescriptions);

    return {
      prescriptions,
      isSearchMode,
      toggleSearchMode,
      searchQuery,
      searchResults,
      searchPerformed,
      searchPrescriptions,
      route
    };
  }
};
</script>

<style scoped>
.prescription-list {
  padding: 20px;
}

.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 5px;
  cursor: pointer;
}

.search-mode {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.search-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.search-btn {
  padding: 8px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

ul {
  list-style: none;
  padding: 0;
}

li {
  margin: 10px 0;
}
</style>
