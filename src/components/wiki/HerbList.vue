<template>
  <ChatBot />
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
            :class="{ active: group === selectedGroup }"
        >
          {{ group }}
        </button>
      </div>

      <!-- 当前分组的药材列表 -->
      <div class="herb-items-container">
        <div
            v-for="herb in herbs"
            :key="herb.id"
            class="herb-card"
            @click="viewHerbDetail(herb.id)"
        >
          <!-- 药材图片，默认隐藏，悬停时显示 -->
          <img
              :src="herb.image"
              alt="药材图片"
              class="herb-image"
          />
          <!-- 药材名称 -->
          <div class="herb-name">{{ herb.name }}</div>
        </div>
      </div>
    </div>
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
import ChatBot from '@/components/AI/ChatBot.vue';
import router from '@/router.js';

export default {
  components: { ChatBot },
  setup() {
    const route = useRoute();
    const groups = ref([]);
    const selectedGroup = ref('');
    const herbs = ref([]);
    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);
    const isClassificationMode = ref(false);

    const loadCategories = async () => {
      groups.value = await getHerbCategories(route.params.lang);
      if (groups.value.length) await selectGroup(groups.value[0]);
    };
    const loadClassifications = async () => {
      groups.value = await getHerbClassifications(route.params.lang);
      if (groups.value.length) await selectGroup(groups.value[0]);
    };
    const selectGroup = async (group) => {
      selectedGroup.value = group;
      if (isClassificationMode.value) {
        herbs.value = await getHerbsByClassification(group, route.params.lang);
      } else {
        herbs.value = await getHerbsByCategory(group, route.params.lang);
      }
    };
    const toggleDisplayMode = async () => {
      isClassificationMode.value = !isClassificationMode.value;
      isSearchMode.value = false;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
      if (isClassificationMode.value) await loadClassifications();
      else await loadCategories();
    };
    const toggleSearchMode = () => {
      isSearchMode.value = !isSearchMode.value;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
    };
    const searchHerbs = async () => {
      if (!searchQuery.value.trim()) return;
      searchResults.value = await searchHerbsByName(searchQuery.value, route.params.lang);
      searchPerformed.value = true;
    };
    const viewHerbDetail = (id) => {
      router.push(`/${route.params.lang}/herbs/${id}`);
    };
    onMounted(async () => {
      await loadCategories();
    });
    watch(() => route.params.lang, async () => {
      if (isClassificationMode.value) await loadClassifications();
      else await loadCategories();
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
      viewHerbDetail
    };
  }
};
</script>

<style scoped>
@import "../../assets/css/component.css";
.herb-list {
  position: fixed;
  width: 80%;
  margin-top: 20px;
  height: 80%;
  overflow-y: auto;
  background-color: #f9f9f9;
  padding: 20px;
  box-sizing: border-box;
}
.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 5px;
  cursor: pointer;
}
.groups {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}
.herb-items-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.herb-card {
  position: relative;
  width: 120px;
  height: 120px;
  border: 1px solid #4CAF50;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  transition: box-shadow 0.3s ease;
  cursor: pointer;
}
.herb-card:hover {
  box-shadow: 0 0 8px rgba(76,175,80,0.6);
}
.herb-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.herb-card:hover .herb-image {
  opacity: 1;
}
.herb-name {
  position: relative;
  z-index: 1;
  color: #333;
  font-weight: bold;
  text-align: center;
  padding: 0 5px;
  transition: all 0.3s ease;
}
.herb-card:hover .herb-name {
  position: absolute;
  bottom: 0;
  width: 100%;
  background: rgba(0,0,0,0.5);
  color: white;
  padding: 4px 0;
}
@media (prefers-color-scheme: dark) {
  .herb-list { background-color: #1e1e1e; color: #f0f0f0; }
  .toggle-mode-btn { background-color: #2a2a2a; border-color: #4CAF50; color: #f0f0f0; }
  .groups button { background-color: #2a2a2a; color: #f0f0f0; border-color: #4CAF50; }
  .herb-card { background: #2a2a2a; border-color: #4CAF50; }
  .herb-name { color: #f0f0f0; }
  .herb-card:hover .herb-name { background: rgba(0,0,0,0.7); }
}
</style>

