<template>
  <div class="game-page">
    <h1>{{ $t('game.title') }}</h1>

    <!-- 游戏选择按钮 -->
    <div class="game-select">
      <router-link :to="{ name: 'HerbGame', params: { lang } }" class="game-button">
        {{ $t('game.herbMode') }}
      </router-link>
      <router-link :to="{ name: 'PrescriptionGame', params: { lang } }" class="game-button">
        {{ $t('game.prescriptionMode') }}
      </router-link>
    </div>

    <ChatBot></ChatBot>
  </div>
</template>

<script>
import { useRoute } from 'vue-router';
import ChatBot from "@/components/AI/ChatBot.vue";
import HerbGame from "@/components/game/HerbGame.vue";
import PrescriptionGame from "@/components/game/PrescriptionGame.vue";

export default {
  name: 'GamePage',
  components: {
    ChatBot,
    HerbGame,
    PrescriptionGame
  },
  setup() {
    const route = useRoute();
    const lang = route.params.lang || 'zh';

    return {
      lang
    };
  }
};
</script>

<style scoped>
.game-page {
  position: fixed;
  width: 100%;
  height: 100%;
  background-color: #f9f9f9; /* 设置背景色 */
  padding: 20px;
  box-sizing: border-box; /* 包括 padding 在内的宽高 */
  overflow-y: auto;
}

.game-select {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  margin-top: 50px;
}
.game-button {
  display: inline-block;
  padding: 15px 30px;
  background-color: #4CAF50;
  color: white;
  font-size: 20px;
  border-radius: 8px;
  text-decoration: none;
  border: none;
}

@media (prefers-color-scheme: dark) {
  .game-page {
    background-color: #1e1e1e;
    color: #f0f0f0;
  }

  .game-button {
    background-color: #4CAF50;
    color: #ffffff;
  }
}
</style>
