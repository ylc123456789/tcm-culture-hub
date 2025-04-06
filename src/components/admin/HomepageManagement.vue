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
    <!-- 添加新图片区域：一次性提交中英文图片 URL -->
    <div class="add-image">
      <h3>{{ t('homepageManagement.addImageTitle') }}</h3>
      <div class="form-group">
        <label>{{ t('homepageManagement.newImageUrlZh') }}:</label>
        <input type="text" v-model="newImageUrlZh" placeholder="请输入中文图片 URL" />
      </div>
      <div class="form-group">
        <label>{{ t('homepageManagement.newImageUrlEn') }}:</label>
        <input type="text" v-model="newImageUrlEn" placeholder="请输入英文图片 URL" />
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
  deleteHomepageImage
} from '@/api/admin/homeManagement.js';

const { t } = useI18n();

// 图片数组，存放所有获取到的图片（每个对象包含 { id, imageUrl, lang }）
const images = ref([]);

// 管理员新增图片相关数据
const newImageUrlZh = ref('');
const newImageUrlEn = ref('');

// 获取中文和英文的图片数据，并合并
const fetchImages = async () => {
  const zhImages = await getHomepageImages('zh');
  const enImages = await getHomepageImages('en');
  images.value = [...zhImages, ...enImages];
};

// 添加新图片（一次性提交中英文图片 URL）
const addImage = async () => {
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

// 删除指定图片（传递图片 id）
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
.add-image input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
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
