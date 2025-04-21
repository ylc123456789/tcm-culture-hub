<template>
  <div class="home-container">
    <h1>选择一个故事</h1>
    <div class="story-list">
      <button
          v-for="story in stories"
          :key="story.id"
          @click="enterStory(story.id)">
        {{ story.name }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // 故事列表
      stories: [
        { id: 1, name: "藿香正气" },
        { id: 2, name: "海上药箱" },
        { id: 3, name: "中医秘方" },
        // 可以继续添加更多的故事
      ]
    };
  },
  methods: {
    // 进入指定故事页面
    enterStory(storyId) {
      // 跳转到对应的故事页面
      this.$router.push({ name: 'StoryPage', params: { storyId: storyId } });
    }
  }
};
</script>

<style scoped>
.home-container {
  text-align: center;
  margin-top: 50px;
}

.story-list button {
  display: block;
  margin: 10px auto;
  padding: 15px 30px;
  background-color: #4CAF50;
  color: white;
  border: none;
  font-size: 18px;
  cursor: pointer;
}

.story-list button:hover {
  background-color: #45a049;
}
</style>
