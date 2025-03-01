<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import polyline from 'polyline';

const logMessages = ref([]);
const errorMessage = ref('');

let startPoint = null;
let endPoint = null;

onMounted(() => {
  const map = L.map('map').setView([39.8768, 116.4770], 13);

  // 添加瓦片图层
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // 设置自定义图标
  const icon = new L.Icon({
    iconUrl: '/static/marker-icon.png',
    iconRetinaUrl: '/static/marker-icon-2x.png',
    shadowUrl: '/static/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  // 在地图中心添加默认标记
  const defaultMarker = L.marker([39.8768, 116.4770], { icon }).addTo(map);
  defaultMarker.bindPopup('This is the start point').openPopup();

  //Example to insert point by array
  const markers = [[40.8768, 116.4770], [41.8768, 116.4770]]
  for (let i = 0; i < markers.length; i++) {
    L.marker([markers[i][0], markers[i][1]], { icon }).addTo(map)
        .bindPopup('This is the auto insert point')
        .openPopup();
  }

  // 监听用户点击地图，添加标记并计算路径
  map.on('click', (event) => {
    const { lat, lng } = event.latlng;

    // 设置起点
    if (!startPoint) {
      startPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map)
          .bindPopup(`Start point: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();
    }
    // 设置终点并计算路径
    else if (!endPoint) {
      endPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map)
          .bindPopup(`End point: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();

      // 计算路径
      renderRoute(startPoint, endPoint, map);
    }
  });
});

async function getRoute(start, end) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&steps=true`;

    const response = await fetch(url);
    if (!response.ok) {
      errorMessage.value = "路径请求失败";
      return [];  // 如果请求失败，返回空数组
    }

    const data = await response.json();

    if (data.routes && data.routes.length > 0) {
      const geometry = data.routes[0].geometry;
      const decodedPath = polyline.decode(geometry);
      if (decodedPath && decodedPath.length > 0) {
        return decodedPath;  // 返回解码后的路径坐标
      }
    }
    return [];
  } catch (error) {
    logMessages.value.push(`getRoute 错误: ${error.message}`);
    errorMessage.value = `getRoute 错误: ${error.message}`;
    return [];
  }
}

async function renderRoute(start, end, map) {
  const route = await getRoute(start, end);

  if (route.length === 0) {
    logMessages.value.push('没有路径可显示');
    return;
  }

  const latLngs = route.map(coord => [coord[0], coord[1]]);  // 反转顺序 [lat, lng]

  try {
    const polylineLayer = L.polyline(latLngs, { color: 'blue' }).addTo(map);
    const bounds = polylineLayer.getBounds();
    map.fitBounds(bounds);
  } catch (error) {
    logMessages.value.push(`渲染路径时发生错误: ${error.message}`);
    errorMessage.value = `渲染路径时发生错误: ${error.message}`;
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

