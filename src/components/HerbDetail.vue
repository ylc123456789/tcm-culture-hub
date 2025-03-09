<template>
  <div class="herb-detail" v-if="herb">
    <h1>{{ herb.name }}</h1>

    <!-- 语言为英语时显示中文名称 -->
    <p v-if="route.params.lang === 'en'" class="cn-name">
      <strong>{{ $t('herb.cnName') }}：</strong>
      {{ herb.cnName || $t('herb.noData') }}
      <button @click="speakText" class="speak-button">🔊</button>
    </p>

    <img :src="herb.image" :alt="herb.name" class="herb-image" v-if="herb.image" />

    <p><strong>{{ $t('herb.category') }}：</strong> {{ herb.category || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.origin') }}：</strong> {{ herb.origin || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.production_regions') }}：</strong> {{ herb.production_regions || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.properties') }}：</strong> {{ herb.properties || $t('herb.noData') }}</p>
    <p><strong>{{ $t('herb.functions') }}：</strong> {{ herb.functions || $t('herb.noData') }}</p>

    <p><strong>{{ $t('herb.related_prescriptions') }}：</strong></p>
    <ul v-if="herb.relate_prescription && herb.relate_prescription.length">
      <li v-for="prescription in herb.relate_prescription" :key="prescription">
        {{ prescription }}
      </li>
    </ul>
    <p v-else>{{ $t('herb.noData') }}</p>

    <p><strong>{{ $t('herb.classification') }}：</strong> {{ herb.classification || $t('herb.noData') }}</p>

    <!-- 返回列表的按钮，确保带上 :lang -->
    <router-link :to="`/${route.params.lang}/herbs`">{{ $t('herb.backToList') }}</router-link>

    <!-- 引用地图组件，并传递药材id -->
    <Map :herbId="herb.id" />
  </div>
  <div v-else>
    <p>{{ $t('loading') }}</p>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import { getHerbDetail } from '@/api/tcm/herbwiki';
import { useRoute } from 'vue-router';
import Map from '@/components/Map.vue';

export default {
  components: {
    Map
  },
  setup() {
    const herb = ref(null);
    const route = useRoute();

    // 获取药材详情
    const loadHerbDetail = async () => {
      herb.value = await getHerbDetail(route.params.id, route.params.lang);
    };

    // 监听语言变化，重新加载数据
    watch(() => route.params.lang, async () => {
      await loadHerbDetail();
    });

    onMounted(loadHerbDetail);

    // 朗读函数
    const speakText = () => {
      if (herb.value && herb.value.cnName) {
        const msg = new SpeechSynthesisUtterance();
        msg.text = herb.value.cnName;
        msg.lang = "zh-CN"; // 设置朗读语言为中文
        window.speechSynthesis.speak(msg);
      }
    };

    return { herb, route, speakText };
  }
};
</script>

<style scoped>
.herb-detail {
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

