<template>
  <div class="admin-herb-list">
    <h1>{{ $t('herbs.title') }}</h1>

    <!-- 搜索模式切换按钮 -->
    <button @click="toggleSearchMode" class="toggle-mode-btn">
      {{ isSearchMode ? $t('herbs.backToCategory') : $t('herbs.enterSearchMode') }}
    </button>

    <!-- 分组模式切换按钮，仅在非搜索模式下显示 -->
    <button @click="toggleDisplayMode" class="toggle-mode-btn" v-if="!isSearchMode">
      {{ isClassificationMode ? $t('herbs.ClassificationMode') : $t('herbs.CategoryMode') }}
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
        <li
            v-for="herb in searchResults"
            :key="herb.id"
            class="herb-item"
            @click="openDetailModal(herb.id)"
        >
          <span>{{ herb.name }}</span>
        </li>
      </ul>
      <p v-else-if="searchPerformed">{{ $t('herbs.noResults') }}</p>
    </div>

    <!-- 分组展示模式 -->
    <div v-else>
      <!-- 分组导航 -->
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
      <ul class="herb-items">
        <li
            v-for="herb in herbs"
            :key="herb.id"
            class="herb-item"
            @click="openDetailModal(herb.id)"
        >
          <span>{{ herb.name }}</span>
        </li>
      </ul>
    </div>

    <!-- 悬浮添加按钮 -->
    <button class="floating-add-btn" @click="openAddModal">
      +
    </button>

    <!-- 药材详情/编辑/添加弹窗 -->
    <div v-if="showDetailModal" class="modal">
      <div class="modal-content detail-modal">
        <button class="close-btn" @click="closeDetailModal">×</button>
        <div v-if="(herbDetail && !isAdding) || isAdding">
          <div v-if="!editMode">
            <!-- 只读详情显示 -->
            <h2>{{ herbDetail.id ? herbDetail.id + ' / ' : '' }}{{ herbDetail.name_zh }} / {{ herbDetail.name_en }}</h2>
            <div class="images">
              <img :src="herbDetail.image_zh" :alt="herbDetail.name_zh" class="herb-image" v-if="herbDetail.image_zh" />
              <img :src="herbDetail.image_en" :alt="herbDetail.name_en" class="herb-image" v-if="herbDetail.image_en" />
            </div>
            <p>
              <strong>{{ $t('herb.category') }}：</strong>
              {{ herbDetail.category_zh || $t('herb.noData') }} / {{ herbDetail.category_en || $t('herb.noData') }}
            </p>
            <p>
              <strong>{{ $t('herb.origin') }}：</strong>
              {{ herbDetail.origin_zh || $t('herb.noData') }} / {{ herbDetail.origin_en || $t('herb.noData') }}
            </p>
            <p>
              <strong>{{ $t('herb.production_regions') }}：</strong>
              {{ herbDetail.production_regions_zh || $t('herb.noData') }} / {{ herbDetail.production_regions_en || $t('herb.noData') }}
            </p>
            <p>
              <strong>{{ $t('herb.properties') }}：</strong>
              {{ herbDetail.properties_zh || $t('herb.noData') }} / {{ herbDetail.properties_en || $t('herb.noData') }}
            </p>
            <p>
              <strong>{{ $t('herb.functions') }}：</strong>
              {{ herbDetail.functions_zh || $t('herb.noData') }} / {{ herbDetail.functions_en || $t('herb.noData') }}
            </p>
            <p>
              <strong>{{ $t('herb.classification') }}：</strong>
              {{ herbDetail.classification_zh || $t('herb.noData') }} / {{ herbDetail.classification_en || $t('herb.noData') }}
            </p>
            <!-- 编辑和删除按钮 -->
            <button class="edit-btn" @click="enterEditMode">{{ $t('herbs.edit') }}</button>
            <button class="delete-btn" @click="deleteHerb">{{ $t('herbs.delete') }}</button>
          </div>
          <div v-else>
            <!-- 编辑/添加表单 -->
            <h2>{{ isAdding ? $t('herbs.addNew') : $t('herbs.editInfo') }}</h2>
            <!-- id 隐式传递，不显示在表单中 -->
            <div class="form-group">
              <label>{{ $t('herb.name_zh') }}：</label>
              <input type="text" v-model="editData.name_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.name_en') }}：</label>
              <input type="text" v-model="editData.name_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.image_zh') }}：</label>
              <input type="text" v-model="editData.image_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.image_en') }}：</label>
              <input type="text" v-model="editData.image_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.category') }} (ZH)：</label>
              <input type="text" v-model="editData.category_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.category') }} (EN)：</label>
              <input type="text" v-model="editData.category_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.origin') }} (ZH)：</label>
              <input type="text" v-model="editData.origin_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.origin') }} (EN)：</label>
              <input type="text" v-model="editData.origin_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.production_regions') }} (ZH)：</label>
              <input type="text" v-model="editData.production_regions_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.production_regions') }} (EN)：</label>
              <input type="text" v-model="editData.production_regions_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.properties') }} (ZH)：</label>
              <input type="text" v-model="editData.properties_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.properties') }} (EN)：</label>
              <input type="text" v-model="editData.properties_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.functions') }} (ZH)：</label>
              <input type="text" v-model="editData.functions_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.functions') }} (EN)：</label>
              <input type="text" v-model="editData.functions_en" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.classification') }} (ZH)：</label>
              <input type="text" v-model="editData.classification_zh" />
            </div>
            <div class="form-group">
              <label>{{ $t('herb.classification') }} (EN)：</label>
              <input type="text" v-model="editData.classification_en" />
            </div>
            <!-- 保存和取消按钮 -->
            <div class="form-actions">
              <button class="save-btn" @click="saveEdit">{{ $t('herbs.save') }}</button>
              <button class="cancel-btn" @click="cancelEdit">{{ $t('herbs.cancel') }}</button>
            </div>
          </div>
        </div>
        <div v-else>
          <p>{{ $t('loading') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n'
import {
  getHerbCategories,
  getHerbClassifications,
  getHerbsByCategory,
  getHerbsByClassification,
  searchHerbsByName,
  getHerbDetailAdmin,
  updateHerbDetailAdmin,
  addHerbDetailAdmin,
  deleteHerbDetailAdmin
} from '@/api/tcm/herbwiki';

export default {
  setup() {
    const route = useRoute();
    const { t } = useI18n()

    // 分组及列表数据
    const groups = ref([]);
    const selectedGroup = ref('');
    const herbs = ref([]);

    // 搜索模式相关
    const isSearchMode = ref(false);
    const searchQuery = ref('');
    const searchResults = ref([]);
    const searchPerformed = ref(false);

    // 分组方式：false 默认按分类，true 按性味分类
    const isClassificationMode = ref(false);

    // 药材详情弹窗及编辑状态
    const showDetailModal = ref(false);
    const herbDetail = ref(null);
    const editMode = ref(false);
    const isAdding = ref(false);
    const editData = ref({});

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

    // 切换分组显示模式
    const toggleDisplayMode = async () => {
      isClassificationMode.value = !isClassificationMode.value;
      searchQuery.value = '';
      searchResults.value = [];
      searchPerformed.value = false;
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

    // 打开详情弹窗（编辑或只读）
    const openDetailModal = async (id) => {
      showDetailModal.value = true;
      editMode.value = false;
      isAdding.value = false;
      herbDetail.value = null;
      herbDetail.value = await getHerbDetailAdmin(id, route.params.lang);
    };

    // 关闭详情弹窗
    const closeDetailModal = () => {
      showDetailModal.value = false;
      herbDetail.value = null;
      editMode.value = false;
      isAdding.value = false;
    };

    // 进入编辑模式（复制详情数据到编辑表单）
    const enterEditMode = () => {
      editMode.value = true;
      editData.value = { ...herbDetail.value };
    };

    // 取消编辑模式
    const cancelEdit = () => {
      editMode.value = false;
      editData.value = { ...herbDetail.value };
    };

    // 保存编辑或添加操作
    const saveEdit = async () => {
      let result = null;
      if (isAdding.value) {
        // 添加操作，action=1，id 隐式传递（不传或为空）
        result = await addHerbDetailAdmin(editData.value, route.params.lang);
      } else {
        // 编辑操作，action=0，id 从编辑数据中隐式传递
        result = await updateHerbDetailAdmin(editData.value, route.params.lang);
      }
      if (result && result.code === 0) {
        alert(result.message || (isAdding.value ? '添加成功' : '更新成功'));
        if (isAdding.value) {
          // 添加后刷新当前分组列表
          await selectGroup(selectedGroup.value);
        } else {
          herbDetail.value = { ...editData.value };
        }
        editMode.value = false;
        isAdding.value = false;
      } else {
        alert(result ? result.message : '操作失败');
      }
    };

    // 删除操作
    const deleteHerb = async () => {
      if (confirm(t('herbs.confirmDelete'))) {
        const result = await deleteHerbDetailAdmin({ id: herbDetail.value.id }, route.params.lang);
        if (result && result.code === 0) {
          alert(result.message || '删除成功');
          closeDetailModal();
          await selectGroup(selectedGroup.value);
        } else {
          alert(result ? result.message : '删除失败');
        }
      }
    };

    // 打开添加新药材弹窗
    const openAddModal = () => {
      showDetailModal.value = true;
      editMode.value = true;
      isAdding.value = true;
      // 初始化空数据，不包含 id
      editData.value = {
        name_zh: '',
        name_en: '',
        image_zh: '',
        image_en: '',
        category_zh: '',
        category_en: '',
        origin_zh: '',
        origin_en: '',
        production_regions_zh: '',
        production_regions_en: '',
        properties_zh: '',
        properties_en: '',
        functions_zh: '',
        functions_en: '',
        classification_zh: '',
        classification_en: ''
      };
      // 清空详情数据
      herbDetail.value = {};
    };

    onMounted(async () => {
      await loadCategories();
    });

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
      openDetailModal,
      closeDetailModal,
      showDetailModal,
      herbDetail,
      editMode,
      editData,
      enterEditMode,
      cancelEdit,
      saveEdit,
      openAddModal,
      isAdding,
      deleteHerb,
      route
    };
  }
};
</script>

<style scoped>
.admin-herb-list {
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
/* 分组导航 */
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

.herb-item {
  cursor: pointer;
  padding: 8px 15px;
  /* 主题色改为橙色 */
  border: 1px solid #ba5f39;
  border-radius: 5px;
  margin: 10px;
  transition: background-color 0.3s;
}
.herb-item:hover {
  background-color: #f6eadf; /* 橙色的浅色 hover 效果 */
}

/* 切换模式按钮 */
.toggle-mode-btn {
  margin-bottom: 15px;
  padding: 8px 15px;
  background-color: #faf0e6; /* 浅橙米色 */
  border: 1px solid #d6b08c; /* 稍深一点 */
  border-radius: 5px;
  cursor: pointer;
}

/* 悬浮添加按钮 */
.floating-add-btn {
  position: fixed;
  top: 15%;
  right: 5%;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  /* 主题色橙色 */
  background-color: #ba5f39;
  color: white;
  font-size: 2rem;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}
.floating-add-btn:hover {
  background-color: #9c4a2d;
}

/* 搜索模式 */
.search-mode {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 搜索输入框 */
.search-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

/* 搜索按钮 */
.search-btn {
  padding: 8px;
  /* 主题色橙色 */
  background-color: #ba5f39;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.search-btn:hover {
  background-color: #9c4a2d;
}

/* 弹窗样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #404040;
  padding: 20px;
  border-radius: 5px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

/* 亮色模式下的弹窗 */
@media (prefers-color-scheme: light) {
  .modal {
    background-color: rgba(255, 255, 255, 0.5);
  }
  .modal-content {
    /* 用米色背景，呼应橙色主题 */
    background-color: #faf0e6;
  }
}

/* 详情弹窗标题 */
.detail-modal h2 {
  margin-top: 0;
}

/* Herb 详情图 */
.herb-image {
  width: 100%;
  max-height: 300px;
  object-fit: contain;
  margin: 10px 0;
}

/* 关闭按钮 */
.close-btn {
  position: absolute;
  top: 5px;
  right: 10px;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
}

/* 编辑表单样式 */
.form-group {
  margin-bottom: 10px;
}
.form-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}
.form-group input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

/* 操作按钮 */
.form-actions {
  margin-top: 15px;
  display: flex;
  justify-content: space-between;
}
.edit-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background-color: #3498db; /* 保留原来蓝色 */
  color: white;
}
.delete-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background-color: #e74c3c; /* 保留红色 */
  color: white;
}
.save-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  /* 主题色橙色 */
  background-color: #ba5f39;
  color: white;
}
.cancel-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background-color: #e74c3c; /* 保留红色 */
  color: white;
}
</style>
