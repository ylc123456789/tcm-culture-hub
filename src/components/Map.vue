<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import polyline from 'polyline';

const logMessages = ref([]);
const errorMessage = ref('');

let startPoint = null;
let endPoint = null;
let map; // 地图对象

onMounted(async () => {
  map = L.map('map').setView([39.8768, 116.4770], 13);

  // 添加瓦片图层
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // 自定义图标
  const icon = new L.Icon({
    iconUrl: '/static/marker-icon.png',
    iconRetinaUrl: '/static/marker-icon-2x.png',
    shadowUrl: '/static/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  // 1️⃣ **显示数据库中的标记点**
  await fetchMarkers(icon);

  // 2️⃣ **显示数据库中的区域**
  await fetchAreas();

  // 3️⃣ **监听用户点击地图，添加标记并计算路径**
  map.on('click', (event) => {
    const { lat, lng } = event.latlng;

    if (!startPoint) {
      startPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map)
          .bindPopup(`起点: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();
    } else if (!endPoint) {
      endPoint = [lat, lng];
      L.marker([lat, lng], { icon }).addTo(map)
          .bindPopup(`终点: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();

      // 计算路径
      renderRoute(startPoint, endPoint, map);
    }
  });
});

// **自动适配开发和生产环境的 API 根路径**
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000'
    : '';

// **从后端获取数据库中的标记，并渲染到地图**
async function fetchMarkers(icon) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/markers`);
    if (!response.ok) {
      throw new Error(`HTTP 错误！状态码: ${response.status}`);
    }

    const data = await response.json();
    console.log('数据库返回的标记数据:', data); // 调试用

    if (data.markers && data.markers.length > 0) {
      data.markers.forEach(([lat, lng]) => {
        console.log(`在地图上添加标记: ${lat}, ${lng}`); // 调试用
        L.marker([lat, lng], { icon })
            .addTo(map)
            .bindPopup(`数据库标记: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      });
    } else {
      console.warn("数据库中没有标记");
    }
  } catch (error) {
    logMessages.value.push(`获取数据库标记失败: ${error.message}`);
    errorMessage.value = `获取数据库标记失败: ${error.message}`;
  }
}

// **从后端获取区域数据并在地图上显示**
async function fetchAreas() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/areas`);
    if (!response.ok) {
      throw new Error(`HTTP 错误！状态码: ${response.status}`);
    }

    const data = await response.json();
    console.log('后端返回的区域数据:', data);

    if (data.areas && data.areas.length > 0) {
      data.areas.forEach(area => {
        const { type, coordinates } = area;

        if (type === 'polygon') {
          // 用多边形围住区域
          L.polygon(coordinates, {
            color: 'red',
            fillColor: 'red',
            fillOpacity: 0.3, // 半透明填充
          }).addTo(map);
        } else if (type === 'rectangle') {
          // 用矩形覆盖区域
          const bounds = [coordinates[0], coordinates[1]];
          L.rectangle(bounds, {
            color: 'green',
            fillColor: 'green',
            fillOpacity: 0.3,
          }).addTo(map);
        }
      });
    } else {
      console.warn("数据库中没有区域数据");
    }
  } catch (error) {
    logMessages.value.push(`获取区域数据失败: ${error.message}`);
    errorMessage.value = `获取区域数据失败: ${error.message}`;
  }
}

// **获取起点到终点的路径**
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
      return polyline.decode(geometry);  // 解码路径
    }
    return [];
  } catch (error) {
    logMessages.value.push(`获取路径错误: ${error.message}`);
    errorMessage.value = `获取路径错误: ${error.message}`;
    return [];
  }
}

// **渲染路径到地图**
async function renderRoute(start, end, map) {
  const route = await getRoute(start, end);

  if (route.length === 0) {
    logMessages.value.push('没有可显示的路径');
    return;
  }

  try {
    const latLngs = route.map(coord => [coord[0], coord[1]]);
    const polylineLayer = L.polyline(latLngs, { color: 'blue' }).addTo(map);
    map.fitBounds(polylineLayer.getBounds());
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


