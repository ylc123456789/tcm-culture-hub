<template>
  <div class="container">
    <div class="map-container">
      <h2 class="map-title">地图区域</h2>
      <Map />
      <RankingList /> <!-- 在地图下方添加排名组件 -->
      <PrescriptionRankingList />  <!-- 新增的药方小测排行榜组件 -->
    </div>
    <div class="content-container">
      <HelloWorld msg="你做到了！" />
      <TheWelcome />
      <router-link to="/new-page">
        <button>去新页面</button>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import HelloWorld from './HelloWorld.vue';
import TheWelcome from './TheWelcome.vue';
import Map from './Map.vue';
import RankingList from './RankingList.vue'; // 引入排名组件
import PrescriptionRankingList from './PrescriptionRankingList.vue'; //药方测试排名
</script>

<style scoped>
.container {
  display: flex;
  width: 100%;
  height: 100vh;
}

.map-container {
  flex: 2;
  height: 100%;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
}
</style>

