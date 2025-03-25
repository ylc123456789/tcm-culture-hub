<template>
  <div class="admin-container">
    <h2>{{ t('admin.title') }}</h2>
    <nav class="admin-nav">
      <button @click="navigateTo('HerbManagement')">
        {{ t('admin.herbManagement') }}
      </button>
      <button @click="navigateTo('PrescriptionManagement')">
        {{ t('admin.prescriptionManagement') }}
      </button>
      <!-- 可继续添加其他管理页面入口 -->
    </nav>
    <div class="admin-content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()

const navigateTo = (childRouteName) => {
  router.push({ name: childRouteName, params: { lang: locale.value } })
}

// 当管理员进入管理页面根路径时，自动跳转到默认的子路由
onMounted(() => {
  // 如果当前 URL 正好是 /:lang/admin（不包含子路由），则自动导航到 HerbManagement 子路由
  if (route.fullPath === `/${locale.value}/admin`) {
    navigateTo('HerbManagement')
  }
})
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

