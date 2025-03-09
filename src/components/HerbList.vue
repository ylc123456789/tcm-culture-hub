<template>
  <div class="herb-list">
    <h1>{{ $t('herbs.title') }}</h1>

    <!-- 搜索模式切换按钮 -->
    <button @click="toggleSearchMode" class="toggle-mode-btn">
      {{ isSearchMode ? $t('herbs.backToCategory') : $t('herbs.enterSearchMode') }}
    </button>

    <!-- 搜索模式 -->
    <div v-if="isSearchMode" class="search-mode">
      <input
          type="text"
          v-model="searchQuery"
          :placeholder="$t('herbs.searchPlaceholder')"
          class="search-input"
      />
      <button @click="searchHerbs" class="search-btn">{{ $t('herbs.search') }}</button>

      <!-- 搜索结果 -->
      <ul v-if="searchResults.length > 0">
        <li v-for="herb in searchResults" :key="herb.id" class="herb-item">
          <router-link :to="`/${$route.params.lang}/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
      <p v-else-if="searchPerformed">{{ $t('herbs.noResults') }}</p>
    </div>

    <div v-else>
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
      <ul>
        <li v-for="herb in herbs" :key="herb.id" class="herb-item">
          <router-link :to="`/${$route.params.lang}/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
    </div>

  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getHerbCategories, getHerbsByCategory, searchHerbsByName } from '@/api/tcm/herbwiki';

export default {
  setup() {
    const route = useRoute();
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);

    // 加载分类
    const loadCategories = async () => {
      categories.value = await getHerbCategories(route.params.lang);
      if (categories.value.length > 0) {
        await selectCategory(categories.value[0]);
      }
    };

    // 选择分类并加载对应药材
    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category, route.params.lang);
    };

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      await loadCategories();
    });

    // 切换搜索模式
    const toggleSearchMode = () => {
      isSearchMode.value = !isSearchMode.value;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
    };

    // 执行搜索
    const searchHerbs = async () => {
      if (!searchQuery.value.trim()) return;
      searchResults.value = await searchHerbsByName(searchQuery.value, route.params.lang);
      searchPerformed.value = true;
    };

    onMounted(loadCategories);

    return {
      categories, selectedCategory, herbs, selectCategory,
      isSearchMode, toggleSearchMode,
      searchQuery, searchResults, searchPerformed, searchHerbs,
      route
    };
  }
};
</script>


<style scoped>
.herb-list {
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

.categories {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

button.active {
  background-color: #4CAF50;
  color: white;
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

.herb-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
}
</style>
