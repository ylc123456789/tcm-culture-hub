<template>
  <div class="herb-list">
    <h1>药材百科</h1>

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
      <li v-for="herb in herbs" :key="herb.id">
        <router-link :to="`/herbs/${herb.id}`">
          {{ herb.name }}
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getHerbCategories, getHerbsByCategory } from '@/api/tcm/herbwiki'; // 引入 API 逻辑

export default {
  setup() {
    const categories = ref([]);
    const selectedCategory = ref('');
    const herbs = ref([]);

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

    return { categories, selectedCategory, herbs, selectCategory };
  }
};
</script>

<style scoped>
.herb-list {
  padding: 20px;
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

ul {
  list-style: none;
  padding: 0;
}

li {
  margin: 10px 0;
}
</style>
