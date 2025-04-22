<template>
  <div class="prescription-detail" v-if="prescription">
    <h1>{{ prescription.name }}</h1>

    <!-- 语言为英语时显示中文名称和拼音 -->
    <div v-if="route.params.lang === 'en'" class="cn-name-container">
      <div class="cn-label"><strong>{{ $t('prescription.cnName') }}：</strong></div>
      <div class="cn-name">
        <div class="pinyin-text">
          <span v-for="(py, index) in pinyinArray" :key="'pinyin-' + index" class="pinyin-item">
            {{ py }}
          </span>
        </div>
        <div class="chinese-text">
          <span v-for="(char, index) in prescription.cnName" :key="'char-' + index" class="chinese-item">
            {{ char }}
          </span>
          <button @click="speakText" class="speak-button">🔊</button>
        </div>
      </div>
    </div>

    <p><strong>{{ $t('prescription.constitute') }}：</strong>
      <span v-if="prescription.constitute">
        <span v-for="(herb, index) in herbLinks" :key="'herb-' + index">
          <!-- 判断是否为-1 -->
          <span v-if="herb.id === -1">
            {{ herb.name }}  <!-- 仅显示药材名 -->
          </span>
          <router-link v-else :to="`/${route.params.lang}/herbs/${herb.id}`">
            {{ herb.name }}  <!-- 超链接到药材详情 -->
          </router-link>
          <span v-if="index < herbLinks.length - 1">, </span>
        </span>
      </span>
      <span v-else>{{ $t('prescription.noData') }}</span>
    </p>

    <p><strong>{{ $t('prescription.action') }}：</strong> {{ prescription.action || $t('prescription.noData') }}</p>
    <p><strong>{{ $t('prescription.indication') }}：</strong> {{ prescription.indication || $t('prescription.noData') }}</p>

    <!-- 返回列表的按钮，确保带上 :lang -->
    <router-link :to="`/${route.params.lang}/prescriptions`">
      {{ $t('prescription.backToList') }}
    </router-link>
  </div>
  <div v-else>
    <p>{{ $t('loading') }}</p>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch } from 'vue';
import { getPrescriptionDetail } from '@/api/tcm/prewiki.js';
import { useRoute } from 'vue-router';
import { pinyin } from 'pinyin-pro';

export default {
  setup() {
    const prescription = ref(null);
    const route = useRoute();

    // 获取药方详情
    const loadPrescriptionDetail = async () => {
      prescription.value = await getPrescriptionDetail(route.params.id, route.params.lang);
    };

    // 监听语言变化，重新获取数据
    watch(() => route.params.lang, async () => {
      await loadPrescriptionDetail();
    });

    // 页面加载时获取数据
    onMounted(loadPrescriptionDetail);

    // 计算拼音，确保与每个汉字对齐
    const pinyinArray = computed(() => {
      if (!prescription.value || !prescription.value.cnName) return [];
      return pinyin(prescription.value.cnName, { toneType: 'none', type: 'array' });
    });

    // 朗读函数
    const speakText = () => {
      if (prescription.value && prescription.value.cnName) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = prescription.value.cnName;
        msg.lang = "zh-CN"; // 朗读中文
        window.speechSynthesis.speak(msg);
      }
    };

    // 提取药材的链接和名称，处理constituteId为-1的情况
    const herbLinks = computed(() => {
      if (!prescription.value || !prescription.value.constituteId) return [];
      return prescription.value.constituteId.map((id, index) => ({
        id,
        name: prescription.value.constitute.split('; ')[index],
      }));
    });


    return { prescription, route, speakText, pinyinArray, herbLinks };
  }
};
</script>

<style scoped>
.prescription-detail {
  padding: 20px;
}

/* 英文模式下的药方名称 */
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
p a {
  color: #3498db;
  text-decoration: none;
  transition: all 0.3s ease;
}

p a:hover {
  color: #1d6fa5;
  text-decoration: underline;
}
</style>
