<template>
  <div class="container">
    <!-- ====== 静态封面区域 ====== -->
    <section class="hero-container">
      <picture>
        <source media="(prefers-color-scheme: light)" srcset="/hero-static-light.jpg" />
        <img src="/hero-static.png" alt="静态封面" class="hero-image" />
      </picture>
      <div class="hero-overlay">
        <h1 class="hero-title">{{ $t('homePage.welcome') }}</h1>
        <p class="hero-subtitle">{{ $t('homePage.tagLine') }}</p>
      </div>
    </section>
    <!-- Phantom-style cards -->
    <section class="tiles">
      <article class="style1">
        <span class="image">
          <img src="/herbWiki.jpeg" alt="" />
        </span>
        <router-link
          :to="{ name: 'HerbList', params: { lang: locale.value } }"
          class="tile-link"
        >
          <h2>{{ $t('homePage.herbWiki')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </router-link>
      </article>
      <article class="style3">
        <span class="image">
          <img src="/preWiki.jpg" alt="" />
        </span>
        <router-link
            :to="{ name: 'PrescriptionList', params: { lang: locale.value } }"
            class="tile-link"
        >
          <h2>{{ $t('homePage.preWiki')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </router-link>
      </article>
      <article class="style5">
        <span class="image">
          <img src="/quiz.jpg" alt="" />
        </span>
        <router-link
            :to="{ name: 'QuizPage', params: { lang: locale.value } }"
            class="tile-link"
        >
          <h2>{{ $t('homePage.quiz')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </router-link>
      </article>
      <article class="style2">
        <span class="image">
          <img src="/game.png" alt="" />
        </span>
        <router-link
            :to="{ name: 'GamePage', params: { lang: locale.value } }"
            class="tile-link"
        >
          <h2>{{ $t('homePage.game')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </router-link>
      </article>
      <article class="style4">
        <span class="image">
          <img src="/story.webp" alt="" />
        </span>
        <router-link
            :to="{ name: 'NewPage', params: { lang: locale.value } }"
            class="tile-link"
        >
          <h2>{{ $t('homePage.story')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </router-link>
      </article>
      <article class="style6">
        <span class="image">
          <img src="/BianQue.jpg" alt="" />
        </span>
        <a href="#" @click.prevent="scrollToAboutUs" class="tile-link">
          <h2>{{ $t('homePage.contact')}}</h2>
          <div class="content">
            <p>Sed nisl arcu euismod sit amet nisi lorem etiam dolor veroeros et feugiat.</p>
          </div>
        </a>
      </article>
    </section>
    <!-- 轮播图片区域-->
    <div class="image-section">
      <div class="text-block">
        <h2>Lorem ipsum dolor adipiscing<br />amet dolor consequat</h2>
        <hr />
        <p>Adipiscing a commodo ante nunc accumsan et interdum mi ante adipiscing. A nunc lobortis non nisl amet vis sed volutpat aclacus nascetur ac non. Lorem curae et ante amet sapien sed tempus adipiscing id accumsan.</p>
      </div>
      <div class="image-container" v-if="bannerImages.length">
        <button class="arrow-btn left" @click="prevBanner">&#10094;</button>
        <button class="arrow-btn right" @click="nextBanner">&#10095;</button>
        <img
            :src="bannerImages[currentBannerIndex].imageUrl"
            alt="养生图片"
            class="image"
        />
      </div>
      <div class="image-container" v-else>
        <p>{{ t('banner.noImage') }}</p>
      </div>
    </div>

<!--    <div class="content-container">-->
<!--      <div class="left-container">-->
<!--        &lt;!&ndash; 显示常见药材 &ndash;&gt;-->
<!--        <div class="herb-list">-->
<!--          <h3>{{ $t('homePage.usefulHerbs') }}</h3>-->
<!--          <div class="herb-items-container">-->
<!--            <div-->
<!--                v-for="herb in herbs"-->
<!--                :key="herb.id"-->
<!--                @click="viewHerbDetail(herb.id)"-->
<!--                class="herb-card"-->
<!--            >-->
<!--              <img :src="herb.image" alt="药材图片" class="herb-image" />-->
<!--              {{ herb.name }}-->
<!--            </div>-->
<!--          </div>-->
<!--        </div>-->

<!--        &lt;!&ndash; 药方列表 &ndash;&gt;-->
<!--        <div class="prescription-list">-->
<!--          <h3>{{ $t('homePage.classicPrescriptions') }}</h3>-->
<!--          <div class="prescription-items-container">-->
<!--            <div-->
<!--                v-for="prescription in prescriptions"-->
<!--                :key="prescription.id"-->
<!--                @click="viewPrescriptionDetail(prescription.id)"-->
<!--                class="prescription-item"-->
<!--            >-->
<!--              {{ prescription.name }}-->
<!--            </div>-->
<!--          </div>-->
<!--        </div>-->
<!--      </div>-->

<!--      <div class="right-container">-->
<!--        &lt;!&ndash; 显示养生信息 &ndash;&gt;-->
<!--        <HealthSuggestion />-->

<!--        &lt;!&ndash; 显示药材排名 &ndash;&gt;-->
<!--        <RankingList />-->

<!--        &lt;!&ndash; 显示药方排名 &ndash;&gt;-->
<!--        <PrescriptionRankingList />-->
<!--      </div>-->
    </div>


  <!-- About Us Section -->
  <section id="about-us" class="about-us">
    <h2>{{ $t('homePage.aboutUs')}}</h2>
    <div class="about-us-content">
      <p>
        {{ $t('homePage.aboutUsContent')}}
      </p>
    </div>
    <div class="about-us-images">
      <img src="/quiz.jpg" alt="Team member 1" />
      <img src="/quiz.jpg" alt="Team member 2" />
      <img src="/quiz.jpg" alt="Team member 3" />
    </div>
  </section>

  <ChatBot></ChatBot>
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

const { t, locale } = useI18n();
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

const navigateTo = (pageName) => {
  router.push({ name: pageName, params: { lang: locale.value } })
}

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

const scrollToAboutUs = () => {
  const el = document.getElementById('about-us');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

const prevBanner = () => {
  currentBannerIndex.value = (currentBannerIndex.value - 1 + bannerImages.value.length) % bannerImages.value.length;
};

const nextBanner = () => {
  currentBannerIndex.value = (currentBannerIndex.value + 1) % bannerImages.value.length;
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
@import '@/assets/css/tile.css';
/* 1. 引入 Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700&family=Open+Sans:wght@400&display=swap');

.container {
  display: flex;
  flex-direction: column;
  width: 100%;
  /* 改为 min-height，允许内容超出时滚动 */
  min-height: 100vh;
}

/* 2. 静态封面区域 */
.hero-container {
  position: relative;
  width: 100%;
  height: 100vh;     /* 固定视口高度 */
  overflow: hidden;   /* 隐藏超出区域，限制 zoom 范围 */
}
.hero-image {
  width: 100%;
  height: auto;
  object-fit: cover;
  margin-top: -15vh;      /* 向上移动 20% 视口高度，可根据需求调整 */
  /* 简单的放大并淡入动画 */
  animation: heroZoomFade 10s ease-out forwards;
}

.hero-container::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 150px; /* 根据需要调整高度 */
  background: linear-gradient(
      rgba(255,255,255,0) 0%,
      rgba(255,255,255,1) 100%
  );
  pointer-events: none;
  z-index: 2;
}
@keyframes heroZoomFade {
  0% {
    transform: scale(1.2);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
/* 3. 文字叠层：居中并加阴影 */
.hero-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #fff;
  text-shadow: 0 2px 8px rgba(0,0,0,0.6);
  padding: 0 1rem; /* 小留白，防止超出 */
}

/* 4. 标题：更大、更显眼的 Montserrat 粗体 */
.hero-title {
  font-family: 'Montserrat', sans-serif;
  font-size: 4rem;       /* 原来 3rem -> 4rem */
  font-weight: 700;
  margin-bottom: 0.5rem;
  line-height: 1.1;
  animation: fadeInUp 1s ease-out forwards;
}

/* 5. 副标题：舒适的 Open Sans 正文字体 */
.hero-subtitle {
  font-family: 'Open Sans', sans-serif;
  font-size: 2rem;       /* 原来 1.5rem -> 2rem */
  font-weight: 400;
  line-height: 1.3;
  animation: fadeInUp 1.5s ease-out forwards;
}
@keyframes fadeInUp {
  0% {
    transform: translateY(20px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.image-section {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 60px;
}

.text-block {
  flex: 1;
  max-width: 500px;
  text-align: left;
  margin-left: 15%;
}

.text-block h2 {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.text-block p {
  font-size: 1rem;
  line-height: 1.6;
  color: #444;
}

.text-block hr {
  margin: 1rem 0;
  border: none;
  border-top: 2px solid #ccc;
  width: 50px;
}

.image-container {
  width: 500px;
  height: 300px;
  margin: auto auto auto auto;
  left: -60px;
  overflow: hidden;
  position: relative;
  border-radius: 12px; /* 添加圆角效果 */
}

.image {
  width: 100%;
  height: 100%;
  object-fit: fill;
}

.content-container {
  display: flex;
  width: 100%;
  /* 改为 auto，让内容区根据实际高度展开 */
  height: auto;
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
tiles{
  padding:5%
}

/* About Us Section */
.about-us {
  width: 100%;
  padding: 60px 20px;
  background-color: #f9f9f9;
  text-align: center;
  margin-top: 40px;
}
.about-us h2 {
  font-size: 2.5rem;
  margin-bottom: 20px;
}
.about-us-content p {
  max-width: 800px;
  margin: 0 auto 40px;
  line-height: 1.6;
  color: #555;
}
.about-us-images {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}
.about-us-images img {
  width: 200px;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.arrow-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(0,0,0,0.5);
  color: white;
  border: none;
  padding: 10px 16px;
  cursor: pointer;
  font-size: 24px;
  z-index: 5;
  border-radius: 4px;
  user-select: none;
}
.arrow-btn.left {
  left: 10px;
}
.arrow-btn.right {
  right: 10px;
}
.arrow-btn:hover {
  background-color: rgba(0,0,0,0.7);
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
  .hero-container::after {
    background: linear-gradient(
      rgba(18, 18, 18, 0) 0%,
      rgba(18, 18, 18, 1) 100%
    );
  }
  .about-us {
    background-color: #1e1e1e;
  }
  .about-us-content p {
    color: #ccc;
  }
  .about-us h2 {
    color: #fff;
  }
  .about-us-images img {
    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }
}
</style>
