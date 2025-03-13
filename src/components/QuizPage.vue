<template>
  <div class="quiz-page">
    <h1>{{ $t('quiz.title') }}</h1>
    <!-- 如果将来有多个 quiz 类型，可在此处增加导航按钮，目前仅引用图片选药材 quiz -->
    <ImageHerbQuiz :key="route.params.lang" />
  </div>
</template>

<script>
import { useRoute } from 'vue-router';
import ImageHerbQuiz from './ImageHerbQuiz.vue';

export default {
  name: 'QuizPage',
  components: { ImageHerbQuiz },
  setup() {
    const route = useRoute();
    return { route };
  }
};
</script>

<style scoped>
.quiz-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style>

