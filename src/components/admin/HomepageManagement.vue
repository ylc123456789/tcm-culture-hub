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

// 图片数组
const images = ref([]);

// 模式选择：'url' 或 'upload'（默认 URL 模式）
const inputMode = ref('url');

// URL 输入方式数据
const newImageUrlZh = ref('');
const newImageUrlEn = ref('');

// 文件上传方式数据
const fileZh = ref(null);
const fileEn = ref(null);

// 获取图片数据（中文和英文）
const fetchImages = async () => {
  const zhImages = await getHomepageImages('zh');
  const enImages = await getHomepageImages('en');
  images.value = [...zhImages, ...enImages];
};

// 处理文件选择（中文图片）
const handleFileChangeZh = (event) => {
  fileZh.value = event.target.files[0];
};

// 处理文件选择（英文图片）
const handleFileChangeEn = (event) => {
  fileEn.value = event.target.files[0];
};

// 添加新图片
const addImage = async () => {
  // 文件上传模式
  if (inputMode.value === 'upload') {
    if (!fileZh.value || !fileEn.value) {
      alert(t('homepageManagement.emptyFile'));
      return;
    }
    const result = await uploadHomepageImages(fileZh.value, fileEn.value);
    if (result) {
      alert(t('homepageManagement.addSuccess'));
      fileZh.value = null;
      fileEn.value = null;
      // 清空文件控件值（需要操作对应 DOM，可通过 ref 获取）
      await fetchImages();
    } else {
      alert(t('homepageManagement.addFail'));
    }
    return;
  }
  // URL 方式模式
  if (!newImageUrlZh.value || !newImageUrlEn.value) {
    alert(t('homepageManagement.emptyUrl'));
    return;
  }
  const result = await addHomepageImages(newImageUrlZh.value, newImageUrlEn.value);
  if (result) {
    alert(t('homepageManagement.addSuccess'));
    newImageUrlZh.value = '';
    newImageUrlEn.value = '';
    await fetchImages();
  } else {
    alert(t('homepageManagement.addFail'));
  }
};

const deleteImage = async (imageId) => {
  if (!confirm(t('homepageManagement.confirmDelete'))) return;
  const result = await deleteHomepageImage(imageId);
  if (result) {
    alert(t('homepageManagement.deleteSuccess'));
    await fetchImages();
  } else {
    alert(t('homepageManagement.deleteFail'));
  }
};

onMounted(async () => {
  await fetchImages();
});
</script>

<style scoped>
.homepage-management {
  padding: 20px;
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
}
.image-item img {
  max-width: 150px;
  max-height: 100px;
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
  max-width: 400px;
}
.add-image .form-group {
  margin-bottom: 10px;
}
.add-image label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}
.add-image input[type="text"],
.add-image input[type="file"] {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.mode-select {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}
.add-btn {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
}
</style>
