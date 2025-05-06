<template>
  <div
      class="story-entry"
      tabindex="0"
      @click="enterStory(story.id)"
      @keydown="enterStory(story.id)"
      ref="entry"
  >
    <!-- 背景轮播容器 -->
    <div class="background-container">
      <img
          v-for="(bg, idx) in backgroundImages"
          :key="idx"
          :src="bg"
          class="background-image"
          :class="{ active: idx === currentBgIndex }"
      />
    </div>

    <!-- 半透明遮罩 -->
    <div class="overlay"></div>

    <!-- 文本内容 -->
    <div class="content">
      <!-- 标题使用t('story.title')，可在 locales 文件里定义中英文 -->
      <h1 class="title">{{ $t('story.title') }}</h1>
      <!-- 提示同理 -->
      <p class="prompt">{{ $t('story.prompt') }}</p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      backgroundImages: [],
      currentBgIndex: 0,
      bgTimer: null,
      stories: [
        {
          id: 1,
          name: '故事模式',
          thumb: '/public/storyImage/images/thumbs/01.jpg',
        },
      ],
    };
  },
  computed: {
    story() {
      return this.stories[0];
    },
  },
  mounted() {
    this.$refs.entry.focus();
    this.startBgRotation();
    // ✅ 在 mounted 中调用 getImageUrl
    this.backgroundImages = [
      this.getImageUrl('/static/Story/bg_storm.jpg'),
      this.getImageUrl('/static/Story/cabin.png'),
      this.getImageUrl('/static/Story/discuss.png'),
    ];
  },
  beforeUnmount() {
    clearInterval(this.bgTimer);
  },
  methods: {
    enterStory(storyId) {
      this.$router.push({
        name: 'story1',
        params: {
          storyId,
          lang: this.$route.params.lang,
        },
      });
    },
    startBgRotation() {
      this.bgTimer = setInterval(() => {
        this.currentBgIndex =
            (this.currentBgIndex + 1) % this.backgroundImages.length;
      }, 5000);
    },
    // ✅ 放在 methods 里
    getImageUrl(imagePath) {
      const baseURL = window.location.origin.includes('localhost')
          ? 'http://localhost:5000'
          : window.location.origin;
      return `${baseURL}${imagePath}`;
    },
  },
};
</script>


<style scoped>
/* 容器 & 对齐 */
.story-entry {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  outline: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}

/* 背景轮播容器，所有图片堆叠在一起 */
.background-container {
  position: absolute;
  width: 100%;
  height: 100%;
}
.background-image {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(4px) brightness(0.6);
  opacity: 0;
  transition: opacity 1s ease-in-out;
}
/* 当前这张图才显现 */
.background-image.active {
  opacity: 1;
}

/* 遮罩：淡入 */
.overlay {
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  animation: fadeInOverlay 1s ease-out forwards;
}
@keyframes fadeInOverlay {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* 文字容器 */
.content {
  position: relative;
  text-align: center;
  color: #fff;
  z-index: 1;
  animation: fadeInUp 1.2s ease-out forwards;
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

/* 标题：稍晚上浮 */
.title {
  font-size: 3rem;
  margin-bottom: 1rem;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
  opacity: 0;
  animation: fadeInUp 1s ease-out 0.5s forwards;
}

/* 提示：闪烁 */
.prompt {
  font-size: 1.5rem;
  opacity: 0;
  animation: fadeInUp 1s ease-out 1s forwards,
  blink 5s infinite 2s;
}
@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75%      { opacity: 0; }
}

/* Utility: 禁用选中 */
.story-entry, .story-entry * {
  user-select: none;
}
</style>
