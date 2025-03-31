<template>
  <div>
    <!-- 未登录状态 -->
    <div v-if="!user">
      <p>{{ $t('suggestion.loginPrompt') }}</p>
    </div>
    <!-- 登录状态，显示从后端获取的养生建议 -->
    <div v-else>
      <p>{{ $t('suggestion.healthSuggestionLabel') }}：{{ suggestion }}</p>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getHealthSuggestion } from '@/api/ai/healthTip.js';
import { useAuthStore } from '@/stores/authStore.js';
import { useI18n } from 'vue-i18n';

export default {
  name: 'HealthSuggestion',
  setup() {
    // 从 Pinia 获取用户信息（注意需在组件内调用 useAuthStore）
    const authStore = useAuthStore();
    const user = authStore.user;
    const suggestion = ref('');

    // 获取路由及 i18n 信息
    const route = useRoute();
    const { t, locale } = useI18n();

    // 从路由参数中获取 lang 参数，默认 'zh'
    const currentLang = ref(route.params.lang || 'zh');
    console.log('Initial language:', currentLang.value);

    // 定义请求养生建议的函数
    const fetchSuggestion = async () => {
      if (!user) return;
      const currentMonth = new Date().getMonth() + 1;
      const params = {
        month: currentMonth,
        username: user.username,
        age: user.age,
        weight: user.weight,
        height: user.height,
        lang: currentLang.value
      };
      console.log('Fetching suggestion with params:', params);
      try {
        const res = await getHealthSuggestion(params);
        console.log('API response:', res.data);
        suggestion.value = res.data.suggestion;
      } catch (error) {
        console.error('Error fetching suggestion:', error);
        suggestion.value = t('suggestion.fetchError');
      }
    };

    // 页面加载时调用接口
    onMounted(() => {
      fetchSuggestion();
    });

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      currentLang.value = route.params.lang;
      console.log(currentLang.value);
      await fetchSuggestion();
    });

    return {
      user,
      suggestion,
      t
    };
  }
};
</script>

<style scoped>
p {
  font-size: 16px;
  line-height: 1.5;
}
</style>
