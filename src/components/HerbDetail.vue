<template>
  <div class="herb-detail" v-if="herb">
    <h1>{{ herb.name }}</h1>
    <img :src="herb.image" :alt="herb.name" class="herb-image" v-if="herb.image" />
    <p><strong>分类：</strong> {{ herb.category || '暂无数据' }}</p>
    <p><strong>原材料：</strong> {{ herb.origin || '暂无数据' }}</p>
    <p><strong>产地：</strong> {{ herb.production_regions || '暂无数据' }}</p>
    <p><strong>性味：</strong> {{ herb.properties || '暂无数据' }}</p>
    <p><strong>功效：</strong> {{ herb.functions || '暂无数据' }}</p>
    <p><strong>相关药方：</strong></p>
    <ul v-if="herb.relate_prescription && herb.relate_prescription.length">
      <li v-for="prescription in herb.relate_prescription" :key="prescription">
        {{ prescription }}
      </li>
    </ul>
    <p v-else>暂无数据</p>
    <p><strong>性味分类：</strong> {{ herb.classification || '暂无数据' }}</p>
    <router-link to="/herbs">返回列表</router-link>

    <!-- 引用地图组件，并传递药材id -->
    <Map :herbId="herb.id" />
  </div>
  <div v-else>
    <p>加载中...</p>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getHerbDetail } from '@/api/tcm/herbwiki'; // 获取药材详情的 API
import { useRoute } from 'vue-router';
import Map from '@/components/Map.vue'; // 引入地图组件

export default {
  components: {
    Map
  },
  setup() {
    const herb = ref(null);
    const route = useRoute();

    onMounted(async () => {
      // 加载药材详情数据
      herb.value = await getHerbDetail(route.params.id);
    });

    return { herb };
  }
};
</script>


