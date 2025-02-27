<script setup>
import { ref, onMounted } from 'vue';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import polyline from 'polyline';


// 地图的中心和缩放级别
const center = ref([51.505, -0.09]);
const zoom = ref(13);

// 用于存储日志信息
const logMessages = ref([]);

// 用于路径请求失败时的错误消息
const errorMessage = ref('');

async function getRoute(start, end) {
  try {
    errorMessage.value = "in getRoute";
    const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&steps=true`;

    // 输出请求 URL 和坐标
    logMessages.value.push(`请求路径的 URL: ${url}`);
    logMessages.value.push(`起点坐标: ${start}`);
    logMessages.value.push(`终点坐标: ${end}`);

    const response = await fetch(url);

    errorMessage.value = "in getRoute1";
    if (!response.ok) {
      errorMessage.value = "路径请求失败";
      logMessages.value.push(`路径请求失败: ${url}`);
      return [];  // 如果请求失败，返回空数组
    }

    errorMessage.value = "in getRoute2";
    const data = await response.json();
    errorMessage.value = `getRoute response: ${JSON.stringify(data)}`;

    // 确认路径数据是否正确
    if (data.routes && data.routes.length > 0) {
      const geometry = data.routes[0].geometry;

      // 解码路径的 polyline 编码
      const decodedPath = polyline.decode(geometry);

      // 检查解码后的路径
      if (decodedPath && decodedPath.length > 0) {
        logMessages.value.push(`路径数据返回成功: ${JSON.stringify(decodedPath.slice(0, 5))}...`);
        return decodedPath;  // 返回解码后的路径坐标
      } else {
        errorMessage.value = "路径数据为空";
        logMessages.value.push("路径数据为空");
        return [];  // 如果路径数据为空，返回空数组
      }
    } else {
      errorMessage.value = "未找到路径";
      logMessages.value.push("未找到路径");
      return [];  // 如果没有路径返回，返回空数组
    }
  } catch (error) {
    // 捕获任何其他错误并记录
    errorMessage.value = `getRoute 捕获错误: ${error.message}`;
    logMessages.value.push(`getRoute 错误: ${error.message}`);
    return [];  // 错误发生时返回空数组
  }
}

async function renderRoute(start, end) {
  errorMessage.value = "in renderRoute";

  const route = await getRoute(start, end);

  // 确保 route 是有效的数组
  logMessages.value.push(`getRoute 返回值: ${JSON.stringify(route)}`);
  errorMessage.value = `getRoute 返回值: ${JSON.stringify(route)}`;

  errorMessage.value = "in renderRoute1";

  if (route.length === 0) {
    logMessages.value.push('没有路径可显示');
    return;
  }

  // 确保坐标顺序是 [lat, lng]
  const latLngs = route.map(coord => [coord[0], coord[1]]);  // 反转顺序 [lat, lng]

  // 打印解码后的路径坐标，检查是否正确
  logMessages.value.push(`渲染路径坐标: ${JSON.stringify(latLngs.slice(0, 5))}...`);

  // 检查 latLngs 是否有效
  if (!latLngs || latLngs.length === 0) {
    logMessages.value.push('路径坐标为空');
    return;
  }

  // 创建路径并将其添加到地图上
  try {
    const polyline = L.polyline(latLngs, { color: 'blue' }).addTo(map);

    // 检查路径的边界
    const bounds = polyline.getBounds();
    logMessages.value.push(`路径边界: ${JSON.stringify(bounds)}`);
    errorMessage.value = `路径边界: ${JSON.stringify(bounds)}`;

    // 调整地图视角以确保路径可见
    map.fitBounds(bounds);

    // 如果路径没有显示，确保路径坐标正确并尝试其他方法进行调试
    if (!bounds.isValid()) {
      logMessages.value.push('路径坐标无效，无法适配视角');
    } else {
      logMessages.value.push('路径已成功渲染');
    }
  } catch (error) {
    // 捕获 polyline 渲染错误
    logMessages.value.push(`渲染路径时发生错误: ${error.message}`);
    errorMessage.value = `渲染路径时发生错误: ${error.message}`;
  }
}


onMounted(() => {
  const map = L.map('map').setView(center.value, zoom.value);

  // 设置自定义图标
  const icon = new L.Icon({
    iconUrl: '/static/marker-icon.png',
    iconRetinaUrl: '/static/marker-icon-2x.png',
    shadowUrl: '/static/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  // 添加瓦片图层
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  // 记录标记的起点和终点
  let startPoint = null;
  let endPoint = null;

  // 添加初始标记
  L.marker(center.value, { icon: icon }).addTo(map)
      .bindPopup('This is a marker')
      .openPopup();

  // 监听用户点击地图，添加标记
  map.on('click', (event) => {
    const { lat, lng } = event.latlng;

    if (!startPoint) {
      startPoint = [lat, lng];
      L.marker([lat, lng], { icon: icon }).addTo(map)
          .bindPopup(`Start point: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();
    } else if (!endPoint) {
      endPoint = [lat, lng];
      L.marker([lat, lng], { icon: icon }).addTo(map)
          .bindPopup(`End point: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          .openPopup();

      // 计算路径
      renderRoute(startPoint, endPoint);
    }
  });
});
</script>

<template>
  <div>
    <!-- 添加地图容器 -->
    <div id="map" style="height: 500px;"></div>

    <!-- 显示日志信息 -->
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