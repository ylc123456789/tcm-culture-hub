<template>
  <div class="story-container" ref="container" @scroll="onScroll">
    <!-- 左侧指示点 -->
    <div class="scroll-indicator">
      <span
          v-for="(story, idx) in stories"
          :key="'dot-' + idx"
          :class="{ dot: true, active: currentIndex === idx }"
      ></span>
    </div>

    <!-- 故事部分 -->
    <section
        v-for="(story, idx) in stories"
        :key="idx"
        class="story-section"
        :style="{ backgroundImage: `url(${story.bg})` }"
        @click="enterStory(story.id)"
    >
      <div class="overlay"></div>
      <div class="story-info">
        <h2>{{ story.name }}</h2>
        <p>{{ $t('story.prompt') }}</p>
      </div>
    </section>


  </div>
</template>

<script>
export default {
  data() {
    return {
      showArrow: false,
      currentIndex: 0,
      stories: [
        {
          id: 1,
          name: '藿香正气',
          bg: this.getImageUrl('/static/Story/bg_storm.jpg'),
        },
        {
          id: 2,
          name: '灵芝传说',
          bg: this.getImageUrl('/static/Story/cabin.png'),
        },
        {
          id: 3,
          name: '草本之心',
          bg: this.getImageUrl('/static/Story/discuss.png'),
        },
      ],
    };
  },
  mounted() {
    this.checkScrollable();
    window.addEventListener('resize', this.checkScrollable);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkScrollable);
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
    getImageUrl(imagePath) {
      const baseURL = window.location.origin.includes('localhost')
          ? 'http://localhost:5000'
          : window.location.origin;
      return `${baseURL}${imagePath}`;
    },
    checkScrollable() {
      const el = this.$refs.container;
      this.showArrow = el.scrollHeight > el.clientHeight;
    },
    onScroll() {
      const scrollTop = this.$refs.container.scrollTop;
      const sectionHeight = window.innerHeight;
      this.currentIndex = Math.round(scrollTop / sectionHeight);
      this.showArrow = false;
    },
  },
};
</script>

<style scoped>
.story-container {
  height: 100vh;
  scroll-snap-type: y mandatory;
  overflow-y: scroll;
  scroll-behavior: smooth;
  position: relative;
}

/* 每个故事 section 占满整页 */
.story-section {
  height: 100vh;
  width: 100vw;
  scroll-snap-align: start;
  position: relative;
  background-size: cover;
  background-position: center;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

/* 遮罩 */
.overlay {
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
}

/* 文本 */
.story-info {
  position: absolute;
  bottom: 80px;
  width: 100%;
  text-align: center;
  color: white;
  z-index: 2;
}

.story-info h2 {
  font-size: 3rem;
  margin: 0;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
}

.story-info p {
  font-size: 1.2rem;
  margin-top: 10px;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
}

/* 禁止选中 */
.story-container,
.story-container * {
  user-select: none;
}

/* 隐藏滚动条 */
.story-container::-webkit-scrollbar {
  display: none;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* 左侧圆点指示器 */
.scroll-indicator {
  position: fixed;
  top: 50%;
  left: 20px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 15px;
  z-index: 10;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #888;
  transition: background-color 0.3s ease;
}

.dot.active {
  background-color: #ffa45c;
}
</style>
