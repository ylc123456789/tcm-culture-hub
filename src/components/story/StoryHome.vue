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
  <div id="main">
    <article class="thumb">
      <a href="/public/storyImage/images/fulls/01.jpg" class="image"><img src="/public/storyImage/images/thumbs/01.jpg" alt="" /></a>
      <h2>Magna feugiat lorem</h2>
      <p>Nunc blandit nisi ligula magna sodales lectus elementum non. Integer id venenatis velit.</p>
    </article>
    <article class="thumb">
      <a href="/public/storyImage/images/fulls/02.jpg" class="image"><img src="/public/storyImage/images/thumbs/02.jpg" alt="" /></a>
      <h2>Nisl adipiscing</h2>
      <p>Nunc blandit nisi ligula magna sodales lectus elementum non. Integer id venenatis velit.</p>
    </article>
    <article class="thumb">
      <a href="/public/storyImage/images/fulls/03.jpg" class="image"><img src="/public/storyImage/images/thumbs/03.jpg" alt="" /></a>
      <h2>Tempus aliquam veroeros</h2>
      <p>Nunc blandit nisi ligula magna sodales lectus elementum non. Integer id venenatis velit.</p>
    </article>
  </div>
</template>

<script>
export default {
  data() {
    return {
      stories: [
        { id: 1, name: "藿香正气" },
        { id: 2, name: "海上药箱" },
        { id: 3, name: "中医秘方" }
      ]
    };
  },
  methods: {
    enterStory(storyId) {
      // 跳转到故事页面，传递故事的 ID
      this.$router.push({ name: 'story1',  params: { storyId: storyId, lang: this.$route.params.lang  } });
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
#main {
  display: -moz-flex;
  display: -webkit-flex;
  display: -ms-flex;
  display: flex;
  -moz-flex-wrap: wrap;
  -webkit-flex-wrap: wrap;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  -webkit-tap-highlight-color: rgba(255, 255, 255, 0);
}

#main .thumb {
  -moz-transition: opacity 1.25s ease-in-out;
  -webkit-transition: opacity 1.25s ease-in-out;
  -ms-transition: opacity 1.25s ease-in-out;
  transition: opacity 1.25s ease-in-out;
  pointer-events: auto;
  opacity: 1;
  overflow: hidden;
  position: relative;
}



#main .thumb > h2 {
  bottom: 1.875em;
  font-size: 0.8em;
  left: 2.1875em;
  margin: 0;
  position: absolute;
  z-index: 1;
}

#main .thumb > p {
  display: none;
}


</style>
