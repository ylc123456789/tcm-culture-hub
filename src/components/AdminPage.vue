<template>
  <div class="admin-container">
    <h2>管理界面</h2>
    <nav class="admin-nav">
      <button @click="navigateTo('HerbManagement')">药材管理</button>
      <button @click="navigateTo('PrescriptionManagement')">药方管理</button>
      <!-- 可继续添加其他管理页面入口 -->
    </nav>
    <div class="admin-content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { locale } = useI18n()

const navigateTo = (childRouteName) => {
  router.push({ name: childRouteName, params: { lang: locale.value } })
}
</script>

<style scoped>
.admin-container {
  padding: 20px;
}
.admin-nav {
  margin-bottom: 20px;
}
.admin-nav button {
  margin-right: 10px;
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
</style>
