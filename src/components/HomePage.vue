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
          <h3>常用药材</h3>
          <div class="herb-items-container">
            <div
                v-for="herb in herbs"
                :key="herb.id"
                @click="viewHerbDetail(herb.id)"
                class="herb-card"
            >
              <img :src="herb.image" alt="药材图片" class="herb-image" />
              {{ herb.name }}
            </div>
          </div>
        </div>

        <!-- 药方列表 -->
        <div class="prescription-list">
          <h3>经典方剂</h3>
          <div class="prescription-items-container">
            <div
                v-for="prescription in prescriptions"
                :key="prescription.id"
                @click="viewPrescriptionDetail(prescription.id)"
                class="prescription-item"
            >
              {{ prescription.name }}
            </div>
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
import {ref, onMounted, watch} from 'vue';
import HealthSuggestion from './AI/HealthSuggestion.vue';
import RankingList from './ranking/RankingList.vue';
import PrescriptionRankingList from './ranking/PrescriptionRankingList.vue';
import ChatBot from "@/components/AI/ChatBot.vue";
import {getPrescriptions} from "@/api/tcm/prewiki.js";
import {getUsefulHerbs} from "@/api/tcm/herbwiki.js";
import {useRoute, useRouter} from "vue-router";

// 保存药材和药方的数据
const herbs = ref();
const prescriptions = ref([]);
const route = useRoute();
const router = useRouter();

const loadUsefulHerbs = async () =>{
  herbs.value = await getUsefulHerbs(route.params.lang);
  herbs.value = herbs.value.slice(0,10);
  console.log(herbs.value);
}

// 获取药方
const loadPrescriptions = async () => {
  const allPrescriptions = await getPrescriptions(route.params.lang);
  prescriptions.value = allPrescriptions.slice(0, 18);  // 只取前20个药方
};

const viewPrescriptionDetail = (id) => {
  router.push(`/${route.params.lang}/prescriptions/${id}`);
};

const viewHerbDetail = (id) => {
  router.push(`/${route.params.lang}/herbs/${id}`);
};

watch(() => route.params.lang, async () => {
  await loadPrescriptions();
  await loadUsefulHerbs();
});

// 页面加载时获取数据
onMounted(() => {
  loadUsefulHerbs()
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
  height: 40%;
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
  flex: 2;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.right-container {
  flex: 1.5;
  display: flex;
  flex-direction: column;
  padding: 20px;
  align-items: center;
}

.prescription-list {
  margin-bottom: 40px;
  display: flex;
  flex-direction: column; /* 让标题和药方项垂直排列 */
}

.prescription-list h3 {
  margin-bottom: 20px; /* 给标题和药方项之间添加间隔 */
  display: block; /* 确保标题占一整行 */
}

.prescription-items-container {
  display: flex;
  flex-wrap: wrap;       /* 允许多行排列 */
  justify-content: space-between;  /* 药方项均匀分布 */
}

.prescription-item {
  padding: 6px 12px;
  border: none; /* 去掉原有的边框 */
  box-shadow: 0 0 0 1px #d3d3d3, 0 0 0 4px #e0e0e0; /* 两层浅色灰线 */
  cursor: pointer;
  width: 15%;            /* 每个药方项占据 15% 的宽度 */
  text-align: center;    /* 居中显示药方名字 */
  margin-bottom: 10px;   /* 每个药方之间的间隔 */
  box-sizing: border-box; /* 包括 padding 和 border 在内 */
  transition: box-shadow 0.3s ease; /* 平滑过渡效果 */
}

.prescription-item:hover {
  box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50; /* 鼠标悬停时变成绿色 */
}

.herb-items-container {
  display: flex;
  flex-wrap: wrap;         /* 允许换行 */
  justify-content: space-between; /* 保证每行均匀分布 */
  gap: 20px;               /* 设置卡片之间的间距 */
}

/* 修改 herb-card 样式，使其与 prescription-item 样式类似 */
.herb-card {
  padding: 10px;
  border: none;
  box-shadow: 0 0 0 1px #d3d3d3, 0 0 0 4px #e0e0e0; /* 两层浅色灰线 */
  cursor: pointer;
  width: 15%;  /* 保证每个 herb-card 宽度与药方项一致 */
  text-align: center;
  margin-bottom: 10px;
  box-sizing: border-box;
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.herb-card:hover {
  box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50; /* 鼠标悬停时变成绿色 */
}

.herb-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  margin-bottom: 10px;  /* 给图片和文字之间加些间隔 */
}

ul {
  padding-left: 20px;
}

li {
  margin: 10px 0;
}
</style>