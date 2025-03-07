<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { fetchHerbArea } from '/src/api/Map/map.js'; // 获取药材产区数据的 API 方法

const errorMessage = ref('');
const loading = ref(true);  // 控制加载状态

let map;

// 通过 props 接收父组件传递的 herbId
const props = defineProps({
  herbId: {
    type: Number,
    required: true
  }
});

onMounted(async () => {
  // 初始化地图
  map = L.map('herb-map').setView([39.8768, 116.4770], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  // 使用 props 中的 herbId 获取产区数据
  const data = await fetchHerbArea(props.herbId);
  console.log(data);

  // 检查数据是否有效并处理
  if (data && data.areas && data.areas.length > 0) {
    console.log("in 1");
    data.areas.forEach(area => {
      console.log("in 2");
      // 绘制单一多边形
      const polygonLayer = L.polygon(area.coordinates, {
        color: 'blue',
        fillColor: 'blue',
        fillOpacity: 0.3,
      }).addTo(map);
      map.fitBounds(polygonLayer.getBounds());
    });
    loading.value = false;  // 数据加载完成，隐藏加载动画
  } else {
    errorMessage.value = '该药材没有产区数据或数据无效';
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <!-- 地图容器 -->
    <div id="herb-map-container" style="position: relative;">
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <div id="herb-map" style="height: 500px;"></div>
    </div>

    <!-- 错误信息展示 -->
    <div v-if="errorMessage" style="color: red; margin-top: 10px;">{{ errorMessage }}</div>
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

/* 旋转动画 */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>


