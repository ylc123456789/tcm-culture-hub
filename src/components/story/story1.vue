<template>
  <div class="story-container">
    <!-- 切换语言按钮 -->
    <div class="language-selector">
      <button @click="toggleLanguage">{{ language === 'zh' ? 'English' : '中文' }}</button>
    </div>

    <!-- 背景图 -->
    <div class="story-background" v-if="currentStory.background">
      <img :src="currentStory.background" alt="Background" />
    </div>

    <!-- 对话 -->
    <div class="story-dialog">
      <p><strong>{{ currentStory.speaker }}</strong></p>
      <p>{{ currentStory.dialog }}</p>
    </div>

    <!-- 选项按钮 -->
    <div class="choices" v-if="currentStory.choices && currentStory.choices.length > 0">
      <button
          v-for="(choice, index) in currentStory.choices"
          :key="index"
          @click="handleChoice(index)">
        {{ choice }}
      </button>
    </div>

    <!-- 播放音频 -->
    <audio v-if="currentStory.audio" :src="currentStory.audio" autoplay></audio>

    <!-- 加载提示 -->
    <div v-if="isLoading">
      <p>正在加载故事...</p>
    </div>
  </div>
</template>

<script>
import { fetchStoryData, handlePlayerChoice } from '@/api/tcm/story.js';  // 导入API函数

export default {
  data() {
    return {
      currentStory: {},   // 当前剧情
      currentStoryId: 1,  // 初始剧情ID
      isLoading: true,    // 加载状态
      language: 'zh'      // 默认语言
    };
  },
  mounted() {
    // 加载初始剧情
    this.loadStory(this.currentStoryId);
  },
  methods: {
    // 切换语言
    toggleLanguage() {
      this.language = this.language === 'zh' ? 'en' : 'zh';  // 切换语言
      this.loadStory(this.currentStoryId);  // 切换语言后重新加载剧情
    },

    // 获取并渲染当前剧情
    async loadStory(storyId) {
      const storyData = await fetchStoryData(storyId);
      if (storyData) {
        // 根据当前语言设置显示内容
        if (this.language === 'en') {
          this.currentStory = {
            ...storyData,
            speaker: storyData.speaker_en,
            dialog: storyData.dialog_en,
            choices: storyData.choices_en
          };
        } else {
          this.currentStory = {
            ...storyData,
            speaker: storyData.speaker,
            dialog: storyData.dialog,
            choices: storyData.choices
          };
        }
        this.isLoading = false;
      } else {
        console.error('加载剧情失败');
      }
    },

    // 玩家选择剧情选项
    async handleChoice(optionIndex) {
      const nextStoryData = await handlePlayerChoice(this.currentStoryId, optionIndex);
      if (nextStoryData) {
        this.currentStoryId = nextStoryData.id; // 更新为下一个剧情的 ID
        this.loadStory(this.currentStoryId);   // 加载下一个剧情
      }
    }
  }
};
</script>

<style scoped>
.story-container {
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
}

.story-background img {
  width: 100%;
  height: auto;
}

.story-dialog {
  margin: 20px 0;
}

.choices button {
  margin: 10px;
  padding: 10px;
  background-color: #ffaa5c;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

.choices button:hover {
  background-color: #ff8e00;
}

.language-selector {
  margin: 10px 0;
}

.language-selector button {
  padding: 8px 16px;
  margin: 5px;
  background-color: #4CAF50;
  color: white;
  border: none;
  cursor: pointer;
}

.language-selector button:hover {
  background-color: #45a049;
}
</style>
