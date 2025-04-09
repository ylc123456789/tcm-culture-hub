<template>
  <div class="container">
    <!-- 轮播图片区域 -->
    <div class="image-container" v-if="bannerImages.length">
      <img
          :src="bannerImages[currentBannerIndex].imageUrl"
          alt="养生图片"
          class="image"
      />
    </div>
    <div class="image-container" v-else>
      <p>{{ t('banner.noImage') }}</p>
    </div>

    <div class="content-container">
      <div class="left-container">
        <!-- 显示常见药材 -->
        <div class="herb-list">
          <h3>{{ $t('homePage.usefulHerbs') }}</h3>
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
          <h3>{{ $t('homePage.classicPrescriptions') }}</h3>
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
import { ref, onMounted, watch, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import HealthSuggestion from './AI/HealthSuggestion.vue';
import RankingList from './ranking/RankingList.vue';
import PrescriptionRankingList from './ranking/PrescriptionRankingList.vue';
import ChatBot from "@/components/AI/ChatBot.vue";
import { getPrescriptions } from "@/api/tcm/prewiki.js";
import { getUsefulHerbs } from "@/api/tcm/herbwiki.js";
import { useRoute, useRouter } from "vue-router";
// 假设已有用于获取banner图片的接口方法
import { getHomepageImages } from '@/api/admin/homeManagement.js';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

// 保存药材和药方数据
const herbs = ref([]);
const prescriptions = ref([]);

// 轮播图片相关数据
const bannerImages = ref([]);
const currentBannerIndex = ref(0);
let bannerTimer = null;

// 加载banner图片（根据当前语言获取）
const fetchBannerImages = async () => {
  // 调用 getBannerImages 获取一个图片数组（每个对象包含 imageUrl 等字段）
  const images = await getHomepageImages(route.params.lang || 'zh');
  bannerImages.value = images;
};

// 启动轮播（如果有多张图片，每隔3秒切换）
const startBannerCarousel = () => {
  if (bannerImages.value.length > 1) {
    bannerTimer = setInterval(() => {
      currentBannerIndex.value = (currentBannerIndex.value + 1) % bannerImages.value.length;
    }, 3000);
  }
};
const stopBannerCarousel = () => {
  if (bannerTimer) clearInterval(bannerTimer);
};

const loadUsefulHerbs = async () => {
  herbs.value = await getUsefulHerbs(route.params.lang);
  herbs.value = herbs.value.slice(0, 10);
  console.log(herbs.value);
};

const loadPrescriptions = async () => {
  const allPrescriptions = await getPrescriptions(route.params.lang);
  prescriptions.value = allPrescriptions.slice(0, 18); // 取前18个药方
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
  await fetchBannerImages();
  currentBannerIndex.value = 0;
  stopBannerCarousel();
  startBannerCarousel();
});

onMounted(async () => {
  await loadUsefulHerbs();
  await loadPrescriptions();
  await fetchBannerImages();
  startBannerCarousel();
});

onUnmounted(() => {
  stopBannerCarousel();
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
  position: relative;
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

/* 以下样式保持不变 */
.prescription-list {
  margin-bottom: 40px;
  display: flex;
  flex-direction: column;
}
.prescription-list h3 {
  margin-bottom: 20px;
  display: block;
}
.prescription-items-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.prescription-item {
  padding: 6px 12px;
  box-shadow: 0 0 0 1px #d3d3d3, 0 0 0 4px #e0e0e0;
  cursor: pointer;
  width: 15%;
  text-align: center;
  margin-bottom: 10px;
  box-sizing: border-box;
  transition: box-shadow 0.3s ease;
}
.prescription-item:hover {
  box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50;
}
.herb-items-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 20px;
}
.herb-card {
  padding: 10px;
  box-shadow: 0 0 0 1px #d3d3d3, 0 0 0 4px #e0e0e0;
  cursor: pointer;
  width: 15%;
  text-align: center;
  margin-bottom: 10px;
  box-sizing: border-box;
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.herb-card:hover {
  box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50;
}
.herb-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  margin-bottom: 10px;
}
ul {
  padding-left: 20px;
}
li {
  margin: 10px 0;
}

@media (prefers-color-scheme: dark) {
  .container {
    background-color: #121212;
    color: #f0f0f0;
  }

  .prescription-item {
    box-shadow: 0 0 0 1px #444, 0 0 0 4px #333;
    color: #f0f0f0;
    background-color: #1e1e1e;
  }

  .prescription-item:hover {
    box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50;
  }

  .herb-card {
    box-shadow: 0 0 0 1px #444, 0 0 0 4px #333;
    background-color: #1e1e1e;
    color: #f0f0f0;
  }

  .herb-card:hover {
    box-shadow: 0 0 0 1px #4CAF50, 0 0 0 2px #4CAF50;
  }
}
</style>
