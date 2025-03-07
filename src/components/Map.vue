<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet-simplify';  // 引入 leaflet-simplify 插件
import { useRoute } from 'vue-router';
import { fetchHerbArea } from '/src/api/Map/map.js'; // 获取药材产区数据的 API 方法

const errorMessage = ref('');
let map;

const route = useRoute();

onMounted(async () => {
  // 初始化 Leaflet 地图（这里初始中心和缩放可根据实际情况调整）
  map = L.map('herb-map').setView([39.8768, 116.4770], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  const herbId = route.params.id;
  const data = await fetchHerbArea(herbId);

  // 检查数据是否有效并处理
  if (data && data.areas && data.areas.length > 0) {
    data.areas.forEach(area => {
      if (area.type === 'Polygon' && area.coordinates && area.coordinates.length > 0) {
        // 创建一个 Polygon 并应用 simplify
        const simplifiedPolygon = L.polygon(area.coordinates, {
          color: 'blue',
          fillColor: 'blue',
          fillOpacity: 0.3,
          smoothFactor: 1,  // 设置简化的平滑因子
          noClip: true      // 防止剪裁多边形
        }).addTo(map);
        map.fitBounds(simplifiedPolygon.getBounds());
      } else if (area.type === 'MultiPolygon' && area.coordinates && area.coordinates.length > 0) {
        // 处理多个多边形
        area.coordinates.forEach(coords => {
          if (coords.length > 0) {
            const simplifiedPolygon = L.polygon(coords, {
              color: 'blue',
              fillColor: 'blue',
              fillOpacity: 0.3,
              smoothFactor: 1,  // 设置简化的平滑因子
              noClip: true      // 防止剪裁多边形
            }).addTo(map);
            map.fitBounds(simplifiedPolygon.getBounds());
          }
        });
      }
    });
  } else {
    errorMessage.value = '该药材没有产区数据或数据无效';
  }
});
</script>

<template>
  <div>
    <!-- 地图容器 -->
    <div id="herb-map" style="height: 500px;"></div>
    <!-- 错误信息展示 -->
    <div v-if="errorMessage" style="color: red; margin-top: 10px;">{{ errorMessage }}</div>
  </div>
</template>

<style scoped>
#herb-map {
  width: 100%;
  height: 500px;
}
</style>


