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
import { ref, onMounted } from 'vue';
import { getPrescriptionDetail } from '@/api/tcm/prewiki';
import { useRoute } from 'vue-router';

export default {
  setup() {
    const prescription = ref(null);
    const route = useRoute();

    onMounted(async () => {
      // 传递当前语言到 API，确保后端返回正确语言数据
      prescription.value = await getPrescriptionDetail(route.params.id, route.params.lang);
    });

    return { prescription, route };
  }
};
</script>

<style scoped>
.prescription-detail {
  padding: 20px;
}
</style>

