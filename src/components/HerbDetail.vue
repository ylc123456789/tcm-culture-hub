<template>
  <div class="herb-detail" v-if="herb">
    <h1>{{ herb.name }}</h1>
    <img :src="herb.image" :alt="herb.name" class="herb-image" v-if="herb.image" />
    <p><strong>分类：</strong> {{ herb.category || '暂无数据' }}</p>
    <p><strong>原材料：</strong> {{ herb.origin || '暂无数据' }}</p>
    <p><strong>产地：</strong> {{ herb.production_regions || '暂无数据' }}</p>
    <p><strong>性味：</strong> {{ herb.properties || '暂无数据' }}</p>
    <p><strong>功效：</strong> {{ herb.functions || '暂无数据' }}</p>

    <!-- 相关药方（字符串列表） -->
    <p><strong>相关药方：</strong></p>
    <ul v-if="herb.relate_prescription && herb.relate_prescription.length">
      <li v-for="prescription in herb.relate_prescription" :key="prescription">
        {{ prescription }}
      </li>
    </ul>
    <p v-else>暂无数据</p>

    <p><strong>性味分类：</strong> {{ herb.classification || '暂无数据' }}</p>
    <router-link to="/herbs">返回列表</router-link>
  </div>
  <div v-else>
    <p>加载中...</p>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getHerbDetail } from '@/api/tcm/herbwiki'; // API 逻辑
import { useRoute } from 'vue-router';

export default {
  setup() {
    const herb = ref(null);
    const route = useRoute();

    onMounted(async () => {
      herb.value = await getHerbDetail(route.params.id); // 加载完整药材信息
    });

    return { herb };
  }
};
</script>

<style scoped>
.herb-detail {
  padding: 20px;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  margin: 5px 0;
}
</style>

