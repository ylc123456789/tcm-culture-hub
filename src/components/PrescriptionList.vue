<template>
  <div class="prescription-list">
    <h1>药方百科</h1>
    <ul>
      <li v-for="prescription in prescriptions" :key="prescription.id">
        <router-link :to="`/prescriptions/${prescription.id}`">
          {{ prescription.name }}
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getPrescriptions } from '@/api/tcm/prewiki'; // 更新引入路径

export default {
  setup() {
    const prescriptions = ref([]);

    onMounted(async () => {
      prescriptions.value = await getPrescriptions(); // 只获取 id 和 name
    });

    return { prescriptions };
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

