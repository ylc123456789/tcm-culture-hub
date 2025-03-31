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
      <!-- 在这里引用养生信息组件 -->
      <HealthSuggestion />
      <router-link to="/new-page">
        <button>去新页面</button>
      </router-link>
    </div>
    <ChatBot />
  </div>
</template>

<script setup>
import HelloWorld from './origin/HelloWorld.vue';
import TheWelcome from './origin/TheWelcome.vue';
import Map from './generalComponents/Map.vue';
import RankingList from './ranking/RankingList.vue';
import PrescriptionRankingList from './ranking/PrescriptionRankingList.vue';
// 引入养生信息组件
import HealthSuggestion from './AI/HealthSuggestion.vue';
import ChatBot from '@/components/AI/ChatBot.vue';
import ChatComponent from "@/components/AI/ChatComponent.vue";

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
