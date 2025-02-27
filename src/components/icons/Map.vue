<template>
  <VMap :zoom="zoom" :center="center" style="width: 100%; height: 500px;">
    <VTileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        :attribution="'&copy; <a href=\'https://www.openstreetmap.org/copyright\'>OpenStreetMap</a> contributors'"
    />
    <VMarker :lat-lng="center" />
  </VMap>
</template>

<script>
import { VMap, VTileLayer, VMarker } from '@vue-leaflet/vue-leaflet';
import 'leaflet/dist/leaflet.css';

export default {
  name: 'Map',
  components: {
    VMap,
    VTileLayer,
    VMarker,
  },
  data() {
    return {
      center: [51.505, -0.09], // 地图中心坐标
      zoom: 13,                // 缩放级别
    };
  },
};
</script>

<style scoped>
#map {
  width: 100%;
  height: 500px;
}
</style>
