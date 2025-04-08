<template>
  <div class="game-page">
    <h1>{{ $t('game.title') }}</h1>

    <!-- 模式切换导航栏 -->
    <div class="mode-tabs">
      <button :class="{ active: currentMode === 'herb' }" @click="switchMode('herb')">
        {{ $t('game.herbMode') }}
      </button>
      <button :class="{ active: currentMode === 'prescription' }" @click="switchMode('prescription')">
        {{ $t('game.prescriptionMode') }}
      </button>
    </div>

    <!-- 根据模式加载对应的组件 -->
    <HerbGame v-if="currentMode === 'herb'" :lang="lang" />
    <PrescriptionGame v-if="currentMode === 'prescription'" :lang="lang" />

  </div>
</template>

<script>
import { ref } from 'vue';
import HerbGame from './HerbGame.vue';
import PrescriptionGame from './PrescriptionGame.vue';
import { useRoute } from 'vue-router';
import ChatBot from "@/components/AI/ChatBot.vue";

export default {
  name: 'GamePage',
  components: {
    ChatBot,
    HerbGame,
    PrescriptionGame
  },
  setup() {
    const route = useRoute();
    const currentMode = ref('herb');
    // 假设语言参数通过路由传入
    const lang = route.params.lang || 'zh';

    const switchMode = (mode) => {
      currentMode.value = mode;
    };

    return {
      currentMode,
      switchMode,
      lang
    };
  }
};
</script>

<style scoped>
.game-page {
  position: fixed;
  width: 100%;
  height: 90%;
  background-color: #f9f9f9; /* 设置背景色 */
  padding: 20px;
  box-sizing: border-box; /* 包括 padding 在内的宽高 */
  overflow-y: auto;
}
.mode-tabs {
  margin-bottom: 20px;
}
.mode-tabs button {
  padding: 8px 15px;
  margin-right: 10px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}
.mode-tabs button.active {
  background-color: #4CAF50;
  color: white;
}

@media (prefers-color-scheme: dark) {
  .game-page {
    background-color: #1e1e1e;
    color: #f0f0f0;
  }

  .mode-tabs button {
    background-color: #2a2a2a;
    color: #f0f0f0;
    border-color: #4CAF50;
  }

  .mode-tabs button.active {
    background-color: #4CAF50;
    color: #ffffff;
  }
}
</style>
