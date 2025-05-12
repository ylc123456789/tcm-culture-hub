<template>
  <ChatBot />
  <div class="herb-list">
    <h1>{{ $t('herbs.title') }}</h1>

    <div class="category-sidebar">
      <ul>
        <li
          v-for="group in groups"
          :key="group.name"
          @click="scrollToGroup(group.name)"
          class="category-item"
        >
          {{ group.name }}
        </li>
      </ul>
    </div>

    <button @click="toggleDisplayMode" class="toggle-mode-btn">
      {{ isClassificationMode ? $t('herbs.ClassificationMode') : $t('herbs.CategoryMode') }}
    </button>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <input
          type="text"
          v-model="searchQuery"
          :placeholder="$t('herbs.searchPlaceholder')"
          class="search-input"
          @keyup.enter="searchHerbs"
      />
      <button
        v-if="searchQuery"
        @click="clearSearch"
        class="clear-btn"
        title="Clear search"
      >
        ×
      </button>
      <button @click="searchHerbs" class="search-btn">
        {{ $t('herbs.search') }}
      </button>
    </div>

    <div v-if="searchPerformed">
      <div class="group">
        <h2 class="group-title">{{ $t('herbs.searchResults') }}</h2>
        <div class="herb-grid">
          <div
              v-for="herb in searchResults"
              :key="herb.id"
              class="herb-item"
              @mouseenter="loadImage(herb.id, herb.image)"
              @click="viewHerbDetail(herb.id)"
          >
            <img
                v-if="loadedImages[herb.id]"
                :src="loadedImages[herb.id]"
              alt="herb image"
              class="herb-image"
            />
            <div
                class="icon"
                :style="{ backgroundColor: `hsl(${getHue(herb.name)}, 60%, 80%)` }"
            >
              {{ herb.name[0] }}
            </div>
            <div class="name">{{ herb.name }}</div>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="groups.length">
      <div
          v-for="group in groups"
          :key="group.name"
          class="group"
      >
        <h2 class="group-title" :id="`group-${group.name}`">{{ group.name }}</h2>
        <div class="herb-grid">
          <div
              v-for="herb in group.herbs"
              :key="herb.id"
              class="herb-item"
              @mouseenter="loadImage(herb.id, herb.image)"
              @click="viewHerbDetail(herb.id)"
          >
            <img
                v-if="loadedImages[herb.id]"
                :src="loadedImages[herb.id]"
              alt="herb image"
              class="herb-image"
            />
            <div
                class="icon"
                :style="{ backgroundColor: `hsl(${getHue(group.name)}, 60%, 80%)` }"
            >
              {{ group.name[0] }}
            </div>
            <div class="name">{{ herb.name }}</div>
          </div>
        </div>
      </div>
    </div>

    <p v-else-if="searchPerformed">
      {{ $t('herbs.noResults') }}
    </p>
  </div>
</template>

<script>
import { ref, reactive, onMounted, watch } from 'vue';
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
    const groups = ref([[]]);
    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);
    const isClassificationMode = ref(false);
    // 保存已经「解锁」要下载的图片 URL
    const loadedImages = reactive({});

    // 用户 hover（或 enter）时再把 URL 写入 loadedImages
    const loadImage = (id, url) => {
      if (!loadedImages[id]) {
        loadedImages[id] = url;
      }
    };

    const loadCategories = async () => {
      const categories = await getHerbCategories(route.params.lang);
      const result = [];
      for (const category of categories) {
        const herbsInCategory = await getHerbsByCategory(category, route.params.lang);
        result.push({ name: category, herbs: herbsInCategory });
      }
      groups.value = result;
    };
    const loadClassifications = async () => {
      const classifications = await getHerbClassifications(route.params.lang);
      const result = [];
      for (const classification of classifications) {
        const herbsInClassification = await getHerbsByClassification(classification, route.params.lang);
        result.push({ name: classification, herbs: herbsInClassification });
      }
      groups.value = result;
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
    const getHue = (key) => {
      let hash = 0;
      for (let i = 0; i < key.length; i++) {
        hash = key.charCodeAt(i) + ((hash << 5) - hash);
      }
      return hash % 360;
    };
    const scrollToGroup = (name) => {
      const target = document.getElementById(`group-${name}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    const clearSearch = () => {
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
      isSearchMode.value = false;
    };
    return {
      groups,
      isSearchMode,
      toggleSearchMode,
      isClassificationMode,
      toggleDisplayMode,
      searchQuery,
      searchResults,
      searchPerformed,
      searchHerbs,
      viewHerbDetail,
      getHue,
      scrollToGroup,
      clearSearch,
      loadedImages,
      loadImage
    };
  }
};
</script>

<style scoped>
@import "../../assets/css/component.css";

/* 定义默认（明亮模式）变量 */
.herb-list {
  padding: 20px;
  background: var(--bg, #faf5ee);
  color: var(--text, #5d5d5a);
  width: 1000px;
  margin: 0 auto;
  --card-bg: #ffffff;
}

/* 明/暗模式切换 */
@media (prefers-color-scheme: dark) {
  .herb-list {
    --bg: #121212;
    --text: #e0e0e0;
    --card-bg: #1f1f1f;
  }
}

/* 切换分类按钮 */
.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: var(--accent, #ba5f39);
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.95rem;
}
.toggle-mode-btn:hover {
  background-color: #9c4a2d;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}
.search-input {
  width: 280px;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--card-bg);
  color: var(--text);
}
.search-btn {
  padding: 8px 16px;
  background-color: var(--accent, #ba5f39);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: background 0.2s;
}
.search-btn:hover {
  background-color: #9c4a2d;
}

/* 分组标题 */
.group {
  margin-bottom: 32px;
}
.group-title {
  font-size: 1.3rem;
  margin: 16px 0 8px;
  border-left: 4px solid var(--accent, #ba5f39);
  padding-left: 8px;
  color: var(--text);
}

/* 卡片网格 */
.herb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

/* 单个卡片 */
.herb-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--card-bg);
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease, height 0.3s ease;
  color: var(--text);
  position: relative;
  overflow: hidden;
  height: 60px; /* Set initial height */
}
.herb-item:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
  height: 160px; /* Expand to show the full image */
  align-items: flex-end; /* Push text to bottom */
  padding: 12px;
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
  border-radius: 8px;
}
.herb-item:hover .herb-image {
  opacity: 1;
}
/* 只保留 position/z-index，移除背景相关 */
.icon, .name {
  position: relative;
  z-index: 1;
}

/* 首字母徽标 */
/* 首字母徽标不加背景，保持原样 */
.icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-weight: bold;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #494949;
}

/* 药材名称 */
/* 药材名称，默认无背景 */
.name {
  flex: 1;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.herb-item:hover .name {
  background: rgba(0, 0, 0, 0.7);
  border-radius: 4px;
  padding: 6px 10px;
  white-space: normal;
  overflow: visible;
  text-overflow: initial;
  word-break: break-word;
  text-align: center;
  color: #ffffff; /* Add this line to make text bright */
}

.category-sidebar {
  position: fixed;
  top: 120px;
  left: 100px;
  width: 150px;
  height: 500px; /* Fixed height */
  overflow-y: auto; /* Enable vertical scrolling */
  background-color: var(--card-bg);
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.category-sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.category-item {
  padding: 8px 12px;
  margin-bottom: 8px;
  background-color: var(--card-bg);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  text-align: center;
  transition: background 0.2s;
}
.category-item:hover {
  background-color: #ba5f39;
  color: white;
}

@media (prefers-color-scheme: dark) {
  .category-sidebar::-webkit-scrollbar {
    width: 8px;
  }
  .category-sidebar::-webkit-scrollbar-track {
    background: transparent;
  }
  .category-sidebar::-webkit-scrollbar-thumb {
    background-color: #666;
    border-radius: 4px;
  }
  .category-sidebar {
    scrollbar-color: #666 transparent;
  }
}

.clear-btn {
  background: transparent;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: var(--text);
  padding: 4px;
}
.clear-btn:hover {
  color: #ba5f39;
}

</style>
