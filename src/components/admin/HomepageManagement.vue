<template>
  <div class="homepage-management">
    <h2>{{ t('homepageManagement.title') }}</h2>
    <!-- 当前首页图片预览 -->
    <div class="image-preview" v-if="homepageImageUrl">
      <p>{{ t('homepageManagement.currentImage') }}:</p>
      <img :src="homepageImageUrl" alt="首页图片" />
    </div>
    <div v-else>
      <p>{{ t('homepageManagement.noImage') }}</p>
    </div>
    <!-- 编辑区域：显示输入框和操作按钮 -->
    <div class="edit-area" v-if="isEditing">
      <label>{{ t('homepageManagement.newImageUrl') }}:</label>
      <input type="text" v-model="newImageUrl" placeholder="请输入新的图片 URL" />
      <div class="actions">
        <button class="save-btn" @click="saveImage">{{ t('homepageManagement.save') }}</button>
        <button class="cancel-btn" @click="cancelEdit">{{ t('homepageManagement.cancel') }}</button>
      </div>
    </div>
    <!-- 非编辑状态：显示编辑按钮 -->
    <div v-else>
      <button class="edit-btn" @click="startEdit">{{ t('homepageManagement.edit') }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { getBannerImage } from '@/api/admin/homeManagement.js' // 调用获取首页图片接口
import { updateHomepageImage } from '@/api/admin/homeManagement.js' // 调用修改首页图片接口
import { useRoute } from 'vue-router';

const { t } = useI18n()

// 当前首页图片 URL
const homepageImageUrl = ref('')
// 编辑状态标识
const isEditing = ref(false)
// 编辑时输入的新图片 URL
const newImageUrl = ref('')

const route = useRoute();

// 加载当前首页图片
const fetchHomepageImage = async () => {
  const url = await getBannerImage(route.params.lang);
  if (url) {
    homepageImageUrl.value = url
  } else {
    console.error('加载首页图片失败')
  }
}

// 开始编辑时，将当前图片 URL 填入输入框
const startEdit = () => {
  newImageUrl.value = homepageImageUrl.value
  isEditing.value = true
}

// 取消编辑
const cancelEdit = () => {
  isEditing.value = false
  newImageUrl.value = ''
}

// 保存新的首页图片 URL
const saveImage = async () => {
  if (!newImageUrl.value) {
    alert(t('homepageManagement.emptyUrl'))
    return
  }
  const result = await updateHomepageImage(newImageUrl.value, route.params.lang)
  if (result) {
    alert(t('homepageManagement.updateSuccess'))
    homepageImageUrl.value = newImageUrl.value
    isEditing.value = false
  } else {
    alert(t('homepageManagement.updateFail'))
  }
}

onMounted(() => {
  fetchHomepageImage()
})
</script>

<style scoped>
.homepage-management {
  padding: 20px;
}
.image-preview {
  margin-bottom: 20px;
}
.image-preview img {
  max-width: 100%;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.edit-area {
  margin-top: 20px;
}
.edit-area label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}
.edit-area input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
.actions {
  margin-top: 10px;
}
.actions button {
  margin-right: 10px;
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.edit-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  background-color: #3498db;
  color: white;
  cursor: pointer;
}
.save-btn {
  background-color: #4CAF50;
  color: white;
}
.cancel-btn {
  background-color: #e74c3c;
  color: white;
}
</style>
