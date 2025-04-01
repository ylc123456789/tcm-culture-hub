<template>
  <div class="container">
    <!-- 图片显示区域 -->
    <div class="image-container">
      <img src="/ic_banner_new.webp" alt="养生图片" class="image" />
    </div>

    <div class="content-container">
      <div class="left-container">
        <!-- 显示常见药材 -->
        <div class="herb-list">
          <h3>常见药材</h3>
          <div class="herb-card" v-for="herb in herbs" :key="herb.id">
            <img :src="herb.image" alt="药材图片" class="herb-image" />
            <p>{{ herb.name }}</p>
          </div>
        </div>

        <!-- 药方列表 -->
        <div class="prescription-list">
          <h3>常用药方</h3>
          <div
              v-for="prescription in prescriptions"
              :key="prescription.id"
              @click="viewDetail(prescription.id)"
              class="prescription-item"
          >
            {{ prescription.name }}
          </div>
        </div>
      </div>

      <div class="right-container">
        <!-- 显示养生信息 -->
        <HealthSuggestion />

        <!-- 显示药材排名 -->
        <RankingList />

        <!-- 显示药方排名 -->
        <PrescriptionRankingList />
      </div>
    </div>
    <chat-bot />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import HealthSuggestion from './AI/HealthSuggestion.vue';
import RankingList from './ranking/RankingList.vue';
import PrescriptionRankingList from './ranking/PrescriptionRankingList.vue';
import ChatBot from "@/components/AI/ChatBot.vue";
import {getPrescriptions} from "@/api/tcm/prewiki.js";
import {useRoute, useRouter} from "vue-router";

// 保存药材和药方的数据
const herbs = ref([]);
const prescriptions = ref([]);
const route = useRoute();
const router = useRouter();

// 获取药方
const loadPrescriptions = async () => {
  const allPrescriptions = await getPrescriptions(route.params.lang);
  prescriptions.value = allPrescriptions.slice(0, 20);  // 只取前20个药方
  console.log(prescriptions.value)
};

const viewDetail = (id) => {
  router.push(`/${route.params.lang}/prescriptions/${id}`);
};

// 页面加载时获取数据
onMounted(() => {

  loadPrescriptions();
});


</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
}

.image-container {
  width: 100%;
  height: 50%;
  overflow: hidden;
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.content-container {
  display: flex;
  width: 100%;
  height: 50%;
}

.left-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.right-container {
  flex: 1.5;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.herb-list, .prescription-list {
  margin-bottom: 40px;
}

.prescription-item {
  padding: 6px 12px;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.herb-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100px;
  margin: 10px;
}

.herb-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
}

ul {
  padding-left: 20px;
}

li {
  margin: 10px 0;
}
</style>