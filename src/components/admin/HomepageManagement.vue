<template>
  <div class="homepage-management">
    <h2>{{ t('homepageManagement.title') }}</h2>
    <!-- 图片列表（显示所有中英文图片） -->
    <div class="image-list" v-if="images.length">
      <div v-for="img in images" :key="img.id" class="image-item">
        <img :src="img.imageUrl" alt="首页图片" />
        <p>{{ t('homepageManagement.lang') }}: {{ img.lang }}</p>
        <button class="delete-btn" @click="deleteImage(img.id)">
          {{ t('homepageManagement.delete') }}
        </button>
      </div>
    </div>
    <div v-else>
      <p>{{ t('homepageManagement.noImage') }}</p>
    </div>

    <!-- 添加新图片区域 -->
    <div class="add-image">
      <h3>{{ t('homepageManagement.addImageTitle') }}</h3>
      <!-- 模式选择 -->
      <div class="form-group mode-select">
        <label>
          <input type="radio" value="url" v-model="inputMode" /> {{ t('homepageManagement.urlMode') }}
        </label>
        <label>
          <input type="radio" value="upload" v-model="inputMode" /> {{ t('homepageManagement.uploadMode') }}
        </label>
      </div>
      <!-- URL 输入方式 -->
      <div v-if="inputMode === 'url'">
        <div class="form-group">
          <label>{{ t('homepageManagement.newImageUrlZh') }}:</label>
          <input type="text" v-model="newImageUrlZh" placeholder="请输入中文图片 URL" />
        </div>
        <div class="form-group">
          <label>{{ t('homepageManagement.newImageUrlEn') }}:</label>
          <input type="text" v-model="newImageUrlEn" placeholder="请输入英文图片 URL" />
        </div>
      </div>
      <!-- 文件上传方式 -->
      <div v-else-if="inputMode === 'upload'">
        <div class="form-group">
          <label>{{ t('homepageManagement.uploadImageZh') }}:</label>
          <input type="file" @change="handleFileChangeZh" />
        </div>
        <div class="form-group">
          <label>{{ t('homepageManagement.uploadImageEn') }}:</label>
          <input type="file" @change="handleFileChangeEn" />
        </div>
      </div>
      <button class="add-btn" @click="addImage">
        {{ t('homepageManagement.add') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  getHomepageImages,
  addHomepageImages,
  deleteHomepageImage,
  uploadHomepageImages
} from '@/api/admin/homeManagement.js';

const { t } = useI18n();
const images = ref([]);
const inputMode = ref('url');
const newImageUrlZh = ref('');
const newImageUrlEn = ref('');
const fileZh = ref(null);
const fileEn = ref(null);

const fetchImages = async () => {
  const zhImages = await getHomepageImages('zh');
  const enImages = await getHomepageImages('en');
  images.value = [...zhImages, ...enImages];
};

const handleFileChangeZh = (e) => { fileZh.value = e.target.files[0]; };
const handleFileChangeEn = (e) => { fileEn.value = e.target.files[0]; };

const addImage = async () => {
  if (inputMode.value === 'upload') {
    if (!fileZh.value || !fileEn.value) {
      return alert(t('homepageManagement.emptyFile'));
    }
    const res = await uploadHomepageImages(fileZh.value, fileEn.value);
    res
        ? (alert(t('homepageManagement.addSuccess')), await fetchImages())
        : alert(t('homepageManagement.addFail'));
    return;
  }
  if (!newImageUrlZh.value || !newImageUrlEn.value) {
    return alert(t('homepageManagement.emptyUrl'));
  }
  const res = await addHomepageImages(newImageUrlZh.value, newImageUrlEn.value);
  res
      ? (alert(t('homepageManagement.addSuccess')), (newImageUrlZh.value = '', newImageUrlEn.value = '', await fetchImages()))
      : alert(t('homepageManagement.addFail'));
};

const deleteImage = async (id) => {
  if (!confirm(t('homepageManagement.confirmDelete'))) return;
  const res = await deleteHomepageImage(id);
  res ? (alert(t('homepageManagement.deleteSuccess')), await fetchImages()) : alert(t('homepageManagement.deleteFail'));
};

onMounted(fetchImages);
</script>

<style scoped>
.homepage-management {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  --accent: #ba5f39;
  --card-bg: #fff;
  background: var(--bg, #faf5ee);
  color: var(--text, #5d5d5a);
}

@media (prefers-color-scheme: dark) {
  .homepage-management {
    --bg: #121212;
    --text: #e0e0e0;
    --card-bg: #1f1f1f;
  }
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
}

.image-item {
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 10px;
  text-align: center;
  flex: 1 1 calc(33% - 20px);
}
.image-item img {
  max-width: 100%;
  height: auto;
  margin-bottom: 5px;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 4px;
}

.add-image {
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 15px;
  width: 100%;
  box-sizing: border-box;
  background: var(--card-bg);
}

.mode-select {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.form-group label {
  font-weight: bold;
  display: block;
  margin-bottom: 5px;
}

.form-group input[type="text"],
.form-group input[type="file"] {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  background: var(--card-bg);
  color: inherit;
}

.add-btn {
  background-color: var(--accent);
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}
.add-btn:hover {
  background-color: #9c4a2d;
}
</style>

