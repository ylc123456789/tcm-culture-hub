<template>
  <div class="prescription-detail" v-if="prescription">
    <h1>{{ prescription.name }}</h1>
    <p><strong>组成：</strong> {{ prescription.constitute }}</p>
    <p><strong>功效：</strong> {{ prescription.action }}</p>
    <p><strong>适应症：</strong> {{ prescription.indication }}</p>
    <router-link to="/prescriptions">返回列表</router-link>
  </div>
  <div v-else>
    <p>加载中...</p>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getPrescriptionDetail } from '@/api/tcm/prewiki'; // 更新引入路径
import { useRoute } from 'vue-router';

export default {
  setup() {
    const prescription = ref(null);
    const route = useRoute();

    onMounted(async () => {
      prescription.value = await getPrescriptionDetail(route.params.id);
    });

    return { prescription };
  }
};
</script>

<style scoped>
.prescription-detail {
  padding: 20px;
}
</style>
