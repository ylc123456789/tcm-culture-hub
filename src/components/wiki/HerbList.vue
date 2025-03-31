<template>
  <div class="herb-list">
    <h1>{{ $t('herbs.title') }}</h1>

    <!-- 搜索模式切换按钮 -->
    <button @click="toggleSearchMode" class="toggle-mode-btn">
      {{ isSearchMode ? $t('herbs.backToCategory') : $t('herbs.enterSearchMode') }}
    </button>

    <!-- 分组模式切换按钮，仅在非搜索模式下显示 -->
    <button @click="toggleDisplayMode" class="toggle-mode-btn" v-if="!isSearchMode">
      {{ isClassificationMode ? $t('herbs.backToCategoryMode') : $t('herbs.enterClassificationMode') }}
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
      <ul v-if="searchResults.length > 0" class="herb-items">
        <li v-for="herb in searchResults" :key="herb.id" class="herb-item">
          <router-link :to="`/${$route.params.lang}/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
      <p v-else-if="searchPerformed">{{ $t('herbs.noResults') }}</p>
    </div>

    <!-- 分组展示模式 -->
    <div v-else>
      <!-- 分组导航（根据当前模式显示分类或性味分类） -->
      <div class="groups">
        <button
            v-for="group in groups"
            :key="group"
            @click="selectGroup(group)"
            :class="{ active: group === selectedGroup }">
          {{ group }}
        </button>
      </div>

      <!-- 当前分组的药材列表，采用居中布局 -->
      <ul class="herb-items">
        <li v-for="herb in herbs" :key="herb.id" class="herb-item">
          <router-link :to="`/${$route.params.lang}/herbs/${herb.id}`">
            {{ herb.name }}
          </router-link>
        </li>
      </ul>
    </div>
    <ChatBot />
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  getHerbCategories,
  getHerbClassifications,
  getHerbsByCategory,
  getHerbsByClassification,
  searchHerbsByName
} from '@/api/tcm/herbwiki.js';
import ChatBot from "@/components/AI/ChatBot.vue";

export default {
  components: {ChatBot},
  setup() {
    const route = useRoute();

    // 用于存放分组数据（可能为分类或性味分类）
    const groups = ref([]);
    const selectedGroup = ref('');
    const herbs = ref([]);

    // 搜索模式相关
    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);

    // 分组方式控制：false 为默认按 category，true 为按 classification
    const isClassificationMode = ref(false);

    // 加载分类数据（默认按 category）
    const loadCategories = async () => {
      groups.value = await getHerbCategories(route.params.lang);
      if (groups.value.length > 0) {
        await selectGroup(groups.value[0]);
      }
    };

    // 加载性味分类数据
    const loadClassifications = async () => {
      groups.value = await getHerbClassifications(route.params.lang);
      if (groups.value.length > 0) {
        await selectGroup(groups.value[0]);
      }
    };

    // 切换分组显示模式（分类或性味分类）
    const toggleDisplayMode = async () => {
      isClassificationMode.value = !isClassificationMode.value;
      // 重置搜索数据
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
      // 根据当前模式加载数据
      if (isClassificationMode.value) {
        await loadClassifications();
      } else {
        await loadCategories();
      }
    };

    // 根据当前分组加载药材数据
    const selectGroup = async (group) => {
      selectedGroup.value = group;
      if (isClassificationMode.value) {
        herbs.value = await getHerbsByClassification(group, route.params.lang);
      } else {
        herbs.value = await getHerbsByCategory(group, route.params.lang);
      }
    };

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

    // 初次加载时默认加载分类数据
    onMounted(async () => {
      await loadCategories();
    });

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      if (isClassificationMode.value) {
        await loadClassifications();
      } else {
        await loadCategories();
      }
    });

    return {
      groups,
      selectedGroup,
      herbs,
      selectGroup,
      isSearchMode,
      toggleSearchMode,
      isClassificationMode,
      toggleDisplayMode,
      searchQuery,
      searchResults,
      searchPerformed,
      searchHerbs,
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

/* 优化后的分组导航布局 */
.groups {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

/* Herb Items 居中显示 */
.herb-items {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

/* 按钮样式 */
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

.herb-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px;
  padding: 6px 12px;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
</style>
