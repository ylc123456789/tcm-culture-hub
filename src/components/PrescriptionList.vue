<template>
  <div class="prescription-list">
    <h1>{{ $t('prescriptions.title') }}</h1>
    <ul>
      <li v-for="prescription in prescriptions" :key="prescription.id">
        <router-link :to="`/${$route.params.lang}/prescriptions/${prescription.id}`">
          {{ prescription.name }}
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getPrescriptions } from '@/api/tcm/prewiki';

export default {
  setup() {
    const route = useRoute();
    const prescriptions = ref([]);

    // 封装加载数据的方法
    const loadPrescriptions = async () => {
      prescriptions.value = await getPrescriptions(route.params.lang);
    };

    // 监听语言变化，重新获取数据
    watch(() => route.params.lang, async () => {
      await loadPrescriptions();
    });

    // 页面加载时获取数据
    onMounted(loadPrescriptions);

    return { prescriptions, route };
  }
};
</script>

<style scoped>
.prescription-list {
  padding: 20px;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  margin: 10px 0;
}
</style>

