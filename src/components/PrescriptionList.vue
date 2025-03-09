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
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getPrescriptions } from '@/api/tcm/prewiki'; // API 逻辑

export default {
  setup() {
    const route = useRoute();
    const prescriptions = ref([]);

    onMounted(async () => {
      prescriptions.value = await getPrescriptions(route.params.lang); // 传入当前语言
    });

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

