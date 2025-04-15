<template>
  <div class="quiz-page">
    <!-- 菜单状态：左右分栏布局 -->
    <div v-if="!quizActive" class="quiz-menu">
      <div class="quiz-column left">
        <h2>{{ $t('quiz.imageHerbQuiz') }}</h2>
        <RankingList />
        <button @click="startQuiz('imageHerb')">{{ $t('quiz.startQuiz') }}</button>
      </div>
      <div class="quiz-column right">
        <h2>{{ $t('quiz.prescriptionQuiz') }}</h2>
        <PrescriptionRankingList />
        <button @click="startQuiz('prescription')">{{ $t('quiz.startQuiz') }}</button>
      </div>
    </div>

    <!-- 开始 quiz 后显示对应组件，并监听返回事件 -->
    <div v-else>
      <component :is="activeQuizComponent"
                 :key="route.params.lang"
                 @back="handleBack" />
    </div>

    <!-- 全局聊天机器人 -->
    <ChatBot />
  </div>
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
  components: {
    RankingList,
    PrescriptionRankingList,
    ChatBot,
    ImageHerbQuiz,
    PrescriptionQuiz
  },
  setup() {
    const route = useRoute();
    // 是否已经开始进入 quiz 的状态
    const quizActive = ref(false);
    // 当前加载的 quiz 组件
    const activeQuizComponent = ref(null);

    // 根据选择启动对应的 quiz
    const startQuiz = (quizType) => {
      if (quizType === 'imageHerb') {
        activeQuizComponent.value = ImageHerbQuiz;
      } else if (quizType === 'prescription') {
        activeQuizComponent.value = PrescriptionQuiz;
      }
      quizActive.value = true;
    };

    // 处理从子组件发来的返回事件
    const handleBack = () => {
      quizActive.value = false;
      activeQuizComponent.value = null;
    };

    return { route, quizActive, activeQuizComponent, startQuiz, handleBack };
  }
};
</script>

<style scoped>
.quiz-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 菜单页面左右分栏布局 */
.quiz-menu {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.quiz-column {
  flex: 1;
  border: 1px solid #ccc;
  border-radius: 5px;
  padding: 20px;
  text-align: center;
}

.quiz-column h2 {
  margin-bottom: 20px;
}

.quiz-column button {
  padding: 10px 20px;
  background-color: #4CAF50;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
}

/* 若有需要，为整体页面中各组件预留区域样式 */
</style>

