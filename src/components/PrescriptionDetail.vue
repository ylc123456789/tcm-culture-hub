<template>
  <div class="prescription-detail" v-if="prescription">
    <h1>{{ prescription.name }}</h1>

    <!-- 语言为英语时显示中文名称 -->
    <p v-if="route.params.lang === 'en'" class="cn-name">
      <strong>{{ $t('prescription.cnName') }}：</strong>
      {{ prescription.cnName || $t('prescription.noData') }}
      <button @click="speakText" class="speak-button">🔊</button>
    </p>

    <p><strong>{{ $t('prescription.constitute') }}：</strong> {{ prescription.constitute || $t('prescription.noData') }}</p>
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
import { ref, onMounted, watch } from 'vue';
import { getPrescriptionDetail } from '@/api/tcm/prewiki';
import { useRoute } from 'vue-router';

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

    // 朗读函数
    const speakText = () => {
      if (prescription.value && prescription.value.cnName) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = prescription.value.cnName;
        msg.lang = "zh-CN"; // 设置为中文
        window.speechSynthesis.speak(msg);
      }
    };

    return { prescription, route, speakText };
  }
};
</script>

<style scoped>
.prescription-detail {
  padding: 20px;
}

/* 仅在英文模式下显示的中文名称样式 */
.cn-name {
  font-size: 1.2em;
  font-weight: bold;
  color: #d35400;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

/* 朗读按钮样式 */
.speak-button {
  margin-left: 10px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2em;
}
</style>
