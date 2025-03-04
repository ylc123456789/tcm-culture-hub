<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { fetchMarkers, fetchAreas, getRoute, fetchWorkers, fetchRoutes } from '/src/api/map/map.js'; // ✅ 引入新 API

const logMessages = ref([]);
const errorMessage = ref('');
let startPoint = null;
let endPoint = null;
let map;

// 颜色列表用于区分数据库中的不同路径
const routeColors = ['red', 'green', 'purple', 'orange', 'brown', 'black', 'pink', 'cyan', 'yellow'];
let colorIndex = 0; // 颜色索引

onMounted(async () => {
  map = L.map('map').setView([39.8768, 116.4770], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  // ✅ 普通标记图标
  const icon = new L.Icon({
    iconUrl: '/static/marker-icon.png',
    iconRetinaUrl: '/static/marker-icon-2x.png',
    shadowUrl: '/static/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  // ✅ 自定义员工图标
  const workerIcon = new L.Icon({
    iconUrl: '/static/worker-icon.png',
    iconRetinaUrl: '/static/worker-icon-2x.png',
    shadowUrl: '/static/marker-shadow.png',
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -35],
    shadowSize: [40, 40],
  });

  // ✅ 加载数据库的标记点
  const markerData = await fetchMarkers();
  markerData.markers.forEach(([lat, lng]) => {
    L.marker([lat, lng], { icon }).addTo(map).bindPopup(`数据库标记: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  });

  // ✅ 加载数据库的区域
  const areaData = await fetchAreas();
  areaData.areas.forEach(area => {
    const { type, coordinates } = area;
    if (type === 'polygon') {
      L.polygon(coordinates, { color: 'red', fillColor: 'red', fillOpacity: 0.3 }).addTo(map);
    } else if (type === 'rectangle') {
      L.rectangle([coordinates[0], coordinates[1]], { color: 'green', fillColor: 'green', fillOpacity: 0.3 }).addTo(map);
    }
  });

  // ✅ 加载员工位置数据并显示标记
  const workerData = await fetchWorkers();
  workerData.workers.forEach(worker => {
    const { lat, lng, name, status } = worker;
    L.marker([lat, lng], { icon: workerIcon })
        .addTo(map)
        .bindPopup(`<b>员工: ${name}</b><br>状态: ${status}`);
  });

  // ✅ 监听地图点击，添加标记并计算路径
  map.on('click', (event) => {
    const { lat, lng } = event.latlng;
    if (!startPoint) {
      startPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map).bindPopup(`起点: ${lat.toFixed(4)}, ${lng.toFixed(4)}`).openPopup();
    } else if (!endPoint) {
      endPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map).bindPopup(`终点: ${lat.toFixed(4)}, ${lng.toFixed(4)}`).openPopup();
      renderRoute(startPoint, endPoint, 'blue'); // 用户手动点击的路径始终为蓝色
    }
  });

  // ✅ 载入后端多条路径
  await loadRoutesFromBackend();
});

// **渲染路径**
async function renderRoute(start, end, color = 'blue') {
  const route = await getRoute(start, end);
  if (route.length === 0) {
    logMessages.value.push('没有可显示的路径');
    return;
  }

  try {
    const latLngs = route.map(coord => [coord[0], coord[1]]);
    const polylineLayer = L.polyline(latLngs, { color }).addTo(map);
    map.fitBounds(polylineLayer.getBounds());
  } catch (error) {
    errorMessage.value = `渲染路径时发生错误: ${error.message}`;
  }
}

// **从后端加载多条路径**
async function loadRoutesFromBackend() {
  try {
    const routesData = await fetchRoutes(); // 获取后端返回的路径数据

    for (const { start, end } of routesData.routes) {
      const color = routeColors[colorIndex % routeColors.length]; // 选择颜色
      await renderRoute(start, end, color);
      colorIndex++; // 递增颜色索引
    }
  } catch (error) {
    errorMessage.value = `加载多条路径失败: ${error.message}`;
  }
}
</script>

<template>
  <div>
    <div id="map" style="height: 500px;"></div>
    <div style="margin-top: 20px;">
      <h3>日志输出</h3>
      <div v-if="errorMessage" style="color: red;">{{ errorMessage }}</div>
      <div v-for="(message, index) in logMessages" :key="index">{{ message }}</div>
    </div>
  </div>
</template>

<style scoped>
#map {
  width: 100%;
  height: 500px;
  background-color: #e0e0e0;
}
</style>




