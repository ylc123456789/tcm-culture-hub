<template>
  <div class="herb-detail" v-if="herb">
    <div class="back-button-container">
      <router-link :to="`/${route.params.lang}/herbs`" class="back-button">
        {{ $t('herb.backToList') }}
      </router-link>
    </div>

    <h1>{{ herb.name }}</h1>

    <!-- 语言为英语时显示中文名称和拼音 -->
    <div v-if="route.params.lang === 'en'" class="cn-name-container">
      <div class="cn-label"><strong>{{ $t('herb.cnName') }}：</strong></div>
      <div class="cn-name">
        <div class="pinyin-text">
          <span v-for="(py, index) in pinyinArray" :key="'pinyin-' + index" class="pinyin-item">
            {{ py }}
          </span>
        </div>
        <div class="chinese-text">
          <span v-for="(char, index) in herb.cnName" :key="'char-' + index" class="chinese-item">
            {{ char }}
          </span>
          <button @click="speakText" class="speak-button">🔊</button>
        </div>
      </div>
    </div>

    <div v-if="!isImageLoaded" class="custom-spinner"></div>
    <img :src="herb.image" :alt="herb.name" class="herb-image" v-if="herb.image" @load="isImageLoaded = true" v-show="isImageLoaded" />

    <p><strong>{{ $t('herb.category') }}：</strong> {{ herb.category || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.origin') }}：</strong> {{ herb.origin || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.production_regions') }}：</strong> {{ herb.production_regions || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.properties') }}：</strong> {{ herb.properties || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.functions') }}：</strong> {{ herb.functions || $t('herb.noData') }}</p>

    <p><strong>{{ $t('herb.related_prescriptions') }}：</strong></p>
    <ul v-if="herb && herb.relate_prescription_id && herb.relate_prescription_id.length">
      <li v-for="(prescriptionId, index) in herb.relate_prescription_id" :key="prescriptionId">
        <router-link :to="`/${route.params.lang}/prescriptions/${prescriptionId}`">
          {{ herb.relate_prescription[index] }}
        </router-link>
      </li>
    </ul>
    <p v-else>{{ $t('herb.noData') }}</p>

    <p><strong>{{ $t('herb.classification') }}：</strong> {{ herb.classification || $t('herb.noData') }}</p>


    <!-- 引用地图组件，并传递药材id -->
    <Map :herbId="herb.id" />
  </div>
  <div v-else>
    <p>{{ $t('loading') }}</p>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch } from 'vue';
import { getHerbDetail } from '@/api/tcm/herbwiki.js';
import { useRoute } from 'vue-router';
import { pinyin } from 'pinyin-pro';
import Map from '@/components/generalComponents/Map.vue';
import router from "@/router.js";
import {getPrescriptionDetail} from "@/api/tcm/prewiki.js";

export default {
  components: {
    Map
  },
  setup() {
    const herb = ref(null);
    const route = useRoute();
    const isImageLoaded = ref(false);

    // 获取药材详情
    const loadHerbDetail = async () => {
      herb.value = await getHerbDetail(route.params.id, route.params.lang);
    };

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      await loadHerbDetail();
    });

    onMounted(loadHerbDetail);

    // 计算拼音，确保与每个汉字对齐
    const pinyinArray = computed(() => {
      if (!herb.value || !herb.value.cnName) return [];
      return pinyin(herb.value.cnName, { toneType: 'none', type: 'array' });
    });

    // 朗读函数
    const speakText = () => {
      if (herb.value && herb.value.cnName) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = herb.value.cnName;
        msg.lang = "zh-CN"; // 朗读中文
        window.speechSynthesis.speak(msg);
      }
    };

    return { herb, route, speakText, pinyinArray, isImageLoaded };
  }
};
</script>

<style scoped>
@import "../../assets/css/component.css";
/* 给整个页面添加背景渐变 */
body {
  background: linear-gradient(to right, purple, lightyellow);
  height: 100vh; /* 确保背景覆盖整个页面的高度 */
  margin: 0; /* 移除默认的页面间距 */
}

.herb-detail {
  position: relative;
  max-width: 70%; /* 最大宽度限制在70% */
  margin: 0 auto; /* 居中对齐 */
  padding: 20px;
}
/* 英文模式下的中药名称 */
.cn-name-container {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
}

/* "Chinese name:" 文字样式 */
.cn-label {
  font-size: 1.2em;
  font-weight: bold;
  color: #d35400;
  margin-right: 10px;
}

/* 拼音和中文采用表格布局 */
.cn-name {
  display: table;
}

/* 拼音与汉字严格对齐 */
.pinyin-text,
.chinese-text {
  display: table-row;
}

/* 让每个拼音和汉字都对齐 */
.pinyin-item,
.chinese-item {
  display: table-cell;
  padding: 0 3px;
  text-align: center;
  font-size: 1em;
}

.pinyin-item {
  color: #3498db; /* 拼音颜色 */
  font-weight: bold;
}

/* 朗读按钮 */
.speak-button {
  margin-left: 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2em;
}

ul li a {
  color: #3498db; /* 链接默认蓝色，跟拼音颜色呼应 */
  text-decoration: none; /* 默认不加下划线 */
  transition: all 0.3s ease; /* 平滑过渡 */
}

ul li a:hover {
  color: #1d6fa5; /* hover变深一点的蓝色 */
  text-decoration: underline; /* hover时加下划线 */
}

.back-button-container {
  margin-bottom: 10px; /* 按钮和标题之间留一点空隙 */
}

.back-button {
  display: inline-block;
  padding: 8px 16px;
  background-color: #3498db;
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: #1d6fa5;
  transform: scale(1.05);
}
</style>
