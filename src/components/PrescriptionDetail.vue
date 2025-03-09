<template>
  <div class="prescription-detail" v-if="prescription">
    <h1>{{ prescription.name }}</h1>
    <p><strong>{{ $t('prescription.constitute') }}：</strong> {{ prescription.constitute }}</p>
    <p><strong>{{ $t('prescription.action') }}：</strong> {{ prescription.action }}</p>
    <p><strong>{{ $t('prescription.indication') }}：</strong> {{ prescription.indication }}</p>

    <!-- 返回列表的按钮，确保带上 :lang -->
    <router-link :to="`/${$route.params.lang}/prescriptions`">
      {{ $t('prescription.backToList') }}
    </router-link>
  </div>
  <div v-else>
    <p>{{ $t('loading') }}</p>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { getPrescriptionDetail } from '@/api/tcm/prewiki';
import { useRoute } from 'vue-router';

export default {
  setup() {
    const prescription = ref(null);
    const route = useRoute();

    // 封装加载数据的方法
    const loadPrescriptionDetail = async () => {
      prescription.value = await getPrescriptionDetail(route.params.id, route.params.lang);
    };

    // 监听语言变化，重新获取数据
    watch(() => route.params.lang, async () => {
      await loadPrescriptionDetail();
    });

    // 页面加载时获取数据
    onMounted(loadPrescriptionDetail);

    return { prescription, route };
  }
};
</script>

<style scoped>
.prescription-detail {
  padding: 20px;
}
</style>

