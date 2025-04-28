<template>
  <div class="home-container">
    <h1>选择一个故事</h1>
    <div class="cards">
      <div
          class="card"
          v-for="story in stories"
          :key="story.id"
          @click="enterStory(story.id)"
      >
        <div class="card-image">
          <img :src="story.thumb" :alt="story.name" />
        </div>
        <div class="card-title">
          {{ story.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      stories: [
        {
          id: 1,
          name: "藿香正气",
          thumb: "/public/storyImage/images/thumbs/01.jpg",
        },
        {
          id: 2,
          name: "海上药箱",
          thumb: "/public/storyImage/images/thumbs/02.jpg",
        },
        {
          id: 3,
          name: "中医秘方",
          thumb: "/public/storyImage/images/thumbs/03.jpg",
        },
      ],
    };
  },
  methods: {
    enterStory(storyId) {
      this.$router.push({
        name: 'story1',
        params: { storyId: storyId, lang: this.$route.params.lang },
      });
    },
  },
};
</script>

<style scoped>
.home-container {
  background-color: var(--color-background-soft);
  color: var(--color-heading);
  text-align: center;
  margin-top: 50px;
}

.home-container h1 {
  margin-bottom: 20px;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin-top: 20px;
}

.card {
  width: 200px;
  cursor: pointer;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background-color: var(--color-background);
  overflow: hidden;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card:hover {
  transform: translateY(-5px);
  border-color: var(--color-border-hover);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-image img {
  width: 100%;
  display: block;
}

.card-title {
  padding: 10px;
  font-size: 16px;
  font-weight: bold;
  background-color: var(--color-background-soft);
  color: var(--color-text);
  text-align: center;
}
</style>
