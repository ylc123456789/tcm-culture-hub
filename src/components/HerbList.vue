<template>
  <div class="herb-list">
    <h1>药材百科</h1>
    <!-- 搜索模式切换按钮 -->
    <button @click="toggleSearchMode" class="toggle-mode-btn">
      {{ isSearchMode ? "返回分类模式" : "进入搜索模式" }}
    </button>
    <!-- 搜索模式 -->
    <div v-if="isSearchMode" class="search-mode">
      <input
          type="text"
          v-model="searchQuery"
          placeholder="请输入药材名称..."
          class="search-input"
      />
      <button @click="searchHerbs" class="search-btn">搜索</button>

      <!-- 搜索结果 -->
      <ul v-if="searchResults.length > 0">
        <li v-for="herb in searchResults" :key="herb.id" class="herb-item">
          <router-link :to="`/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
      <p v-else-if="searchPerformed">未找到相关药材</p>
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
          <router-link :to="`/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
    </div>

  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getHerbCategories, getHerbsByCategory, searchHerbsByName } from '@/api/tcm/herbwiki'; // 引入 API 逻辑

export default {
  setup() {
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

    const isSearchMode = ref(false); // 是否处于搜索模式
    const searchQuery = ref(''); // 搜索输入框的值
    const searchResults = ref([]); // 搜索结果
    const searchPerformed = ref(false); // 是否进行了搜索

    // 加载分类
    onMounted(async () => {
      categories.value = await getHerbCategories();
      if (categories.value.length > 0) {
        selectCategory(categories.value[0]); // 默认选择第一个分类
      }
    });

    // 选择分类并加载对应药材
    const selectCategory = async (category) => {
      selectedCategory.value = category;
      herbs.value = await getHerbsByCategory(category);
    };

    // 切换搜索模式
    const toggleSearchMode = () => {
      isSearchMode.value = !isSearchMode.value;
      searchQuery.value = ''; // 清空搜索框
      searchResults.value = [];
      searchPerformed.value = false;
    };

    // 执行搜索
    const searchHerbs = async () => {
      if (!searchQuery.value.trim()) return;
      searchResults.value = await searchHerbsByName(searchQuery.value);
      searchPerformed.value = true; // 标记已进行搜索
    };

    return {
      categories, selectedCategory, herbs, selectCategory,
      isSearchMode, toggleSearchMode,
      searchQuery, searchResults, searchPerformed, searchHerbs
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