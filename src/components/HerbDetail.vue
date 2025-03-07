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

    <!-- 新增产区地图 -->
    <div id="herb-area-map" style="height: 400px; margin-top: 20px;"></div>
  </div>
  <div v-else>
    <p>加载中...</p>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue';
import { getHerbDetail } from '@/api/tcm/herbwiki'; // 获取药材详情的 API
import { fetchHerbArea } from '@/api/Map/map.js'; // 新增的获取产区边界数据的 API
import { useRoute } from 'vue-router';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default {
  setup() {
    const herb = ref(null);
    const route = useRoute();
    let map;

    onMounted(async () => {
      // 加载药材详情数据
      herb.value = await getHerbDetail(route.params.id);

      // 确保 DOM 更新后再初始化地图
      nextTick(() => {
        // 初始化 Leaflet 地图
        map = L.map('herb-area-map').setView([39.8768, 116.4770], 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        // 获取产区边界数据，并绘制多边形
        fetchHerbArea(route.params.id).then(data => {
          if (data && data.area && data.area.coordinates) {
            // 假设 data.area.coordinates 为 [[lat, lng], [lat, lng], ...]
            const polygonLayer = L.polygon(data.area.coordinates, {
              color: 'blue',
              fillColor: 'blue',
              fillOpacity: 0.3
            }).addTo(map);
            // 自动调整地图视图以适应产区范围
            map.fitBounds(polygonLayer.getBounds());
          }
        });
      });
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
.herb-image {
  max-width: 100%;
}
</style>


