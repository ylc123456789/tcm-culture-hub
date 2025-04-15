<template>
  <div class="quiz-page">
    <h1>{{ $t('quiz.title') }}</h1>
    <!-- 导航栏，供用户选择不同的 quiz 模式 -->
    <div class="quiz-nav">
      <button
          :class="{ active: currentQuiz === 'imageHerb' }"
          @click="switchQuiz('imageHerb')"
      >
        {{ $t('quiz.imageHerbQuiz') }}
      </button>
      <button
          :class="{ active: currentQuiz === 'prescription' }"
          @click="switchQuiz('prescription')"
      >
        {{ $t('quiz.prescriptionQuiz') }}
      </button>
    </div>
    <!-- 根据当前模式加载对应的组件 -->
    <ImageHerbQuiz v-if="currentQuiz === 'imageHerb'" :key="route.params.lang" />
    <PrescriptionQuiz v-if="currentQuiz === 'prescription'" :key="route.params.lang" />
  </div>
  <!-- 显示药材排名 -->
  <RankingList />
  <a> </a>
  <!-- 显示药方排名 -->
  <PrescriptionRankingList />

  <ChatBot />
</template>

<script>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import ImageHerbQuiz from './ImageHerbQuiz.vue';
import PrescriptionQuiz from './PrescriptionQuiz.vue';
import ChatBot from "@/components/AI/ChatBot.vue";
import PrescriptionRankingList from "@/components/ranking/PrescriptionRankingList.vue";
import RankingList from "@/components/ranking/RankingList.vue";

export default {
  name: 'QuizPage',
  components: {RankingList, PrescriptionRankingList, ChatBot, ImageHerbQuiz, PrescriptionQuiz },
  setup() {
    const route = useRoute();
    const currentQuiz = ref('imageHerb');

    const switchQuiz = (quizType) => {
      currentQuiz.value = quizType;
    };

    return { route, currentQuiz, switchQuiz };
  }
};
</script>

<style scoped>
.quiz-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.quiz-nav {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

.quiz-nav button {
  padding: 8px 15px;
  background-color: white;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.quiz-nav button.active {
  background-color: #4CAF50;
  color: white;
}
</style>
