<script setup>
import { ref, onMounted, watch } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { fetchHerbArea } from '/src/api/Map/map.js'; // 获取药材产区数据的 API 方法
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';

const route = useRoute();
const { t } = useI18n();

const errorMessage = ref('');
const loading = ref(true); // 控制加载状态
let map;
let polygonLayers = [];

// 通过 props 接收父组件传递的 herbId
const props = defineProps({
  herbId: {
    type: Number,
    required: true
  }
});

// 加载地图数据的方法
const loadHerbArea = async () => {
  loading.value = true;
  errorMessage.value = '';

  // 如果地图已初始化，则清除已有的多边形图层
  polygonLayers.forEach(layer => map.removeLayer(layer));
  polygonLayers = [];

  // 请求 API，获取药材产区数据
  const data = await fetchHerbArea(props.herbId, route.params.lang);
  console.log("获取的产区数据：", data);

  if (data && data.areas && data.areas.length > 0) {
    // 用 featureGroup 收集所有多边形
    const group = L.featureGroup();

    data.areas.forEach(area => {
      const polygonLayer = L.polygon(area.coordinates, {
        color: '#BA5F39',
        fillColor: '#BA5F39',
        fillOpacity: 0.3,
      }).addTo(map);
      polygonLayers.push(polygonLayer);
      group.addLayer(polygonLayer);
    });

    // 一次性 fitBounds 到所有多边形的总体边界，带 padding 并限制最大放大级别
    map.fitBounds(group.getBounds(), {
      padding: [40, 40],
      maxZoom: 10
    });

    errorMessage.value = '';
  } else {
    errorMessage.value = t('map.noData'); // 支持国际化
  }

  loading.value = false;
};

// 组件挂载后初始化地图
onMounted(() => {
  map = L.map('herb-map').setView([39.8768, 116.4770], 5);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, HERE, Garmin, USGS, Intermap…'
  }).addTo(map);

  loadHerbArea();
});

// 监听语言切换，重新加载地图数据
watch(() => route.params.lang, async () => {
  await loadHerbArea();
});
</script>

<template>
  <div>
    <!-- 地图容器 -->
    <div id="herb-map-container">
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <p>{{ $t('loading') }}</p>
      </div>
      <div id="herb-map"></div>
    </div>

    <!-- 错误信息展示 -->
    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
  </div>
</template>

<style scoped>
#herb-map-container {
  position: relative;
  width: 100%;
  height: 500px;
}

#herb-map {
  width: 100%;
  height: 100%;
}

/* 加载动画样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}

.error-message {
  color: red;
  text-align: center;
  margin-top: 10px;
  font-weight: bold;
}

/* 旋转动画 */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>

