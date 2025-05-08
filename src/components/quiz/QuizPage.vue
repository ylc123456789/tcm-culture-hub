<template>
  <div class="quiz-page">
    <!-- 菜单状态：左右分栏布局 -->
    <div v-if="!quizActive" class="quiz-menu" :class="quizMenuClass"
         @mouseleave="setHover('')">
      <div class="quiz-column left" @mouseenter="setHover('left')">
        <div class="content-overlay">
          <h2>{{ $t('quiz.imageHerbQuiz') }}</h2>
          <RankingList />
          <button @click="startQuiz('imageHerb')">{{ $t('quiz.startQuiz') }}</button>
        </div>
      </div>
      <div class="quiz-column right" @mouseenter="setHover('right')">
        <div class="content-overlay">
          <h2>{{ $t('quiz.prescriptionQuiz') }}</h2>
          <PrescriptionRankingList />
          <button @click="startQuiz('prescription')">{{ $t('quiz.startQuiz') }}</button>
        </div>
      </div>
    </div>

    <!-- 开始 quiz 后显示对应组件，并监听返回事件 -->
    <div v-else class="quiz-container">
      <component :is="activeQuizComponent"
                 :key="route.params.lang"
                 @back="handleBack" />
    </div>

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

    const quizMenuClass = ref('');
    const setHover = (side) => {
      quizMenuClass.value = side ? `hover-${side}` : '';
    };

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

    return { route, quizActive, activeQuizComponent, startQuiz, handleBack, quizMenuClass, setHover };
  }
};
</script>

<style scoped>
/* 设置页面占满整个屏幕 */
.quiz-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* 菜单页面左右分栏布局 */
.quiz-menu {
  display: flex;
  height: 100%;
  position: relative;
}

.quiz-menu::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 200%; /* 让它横向足够长 */
  height: 2px; /* 变成一条横线 */
  background: rgba(0, 0, 0, 0.3);
  transform: rotate(20deg) translate(-50%, 0); /* 旋转并居中 */
  transform-origin: center;
  z-index: 2;
  pointer-events: none;
}

/* 每个分栏均分屏幕，并设置背景图片 */
.quiz-column {
  flex: 1;
  position: relative;
  background-size: cover;
  background-position: center;
  transition: flex 0.4s ease, filter 0.4s ease, clip-path 0.4s ease;
}

/* 左侧背景图片（修改下面 URL 为你实际图片的地址） */
.quiz-column.left {
  background-image: url('/herbQuiz.jpg');
  z-index: 1;
}

/* 右侧背景图片（修改下面 URL 为你实际图片的地址） */
.quiz-column.right {
  background-image: url('/preQuiz.png');
  z-index: 1;
}

/* 内容叠加层，提升文本和按钮的可读性 */
.content-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.2); /* 半透明的白色背景 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* 标题样式 */
.quiz-column h2 {
  margin-bottom: 20px;
}

/* 按钮样式 */
.quiz-column button {
  padding: 10px 20px;
  background-color: #4CAF50;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
  margin-top: 10px;
}

/* 测验状态下容器样式 */
.quiz-container {
  height: 100%;
  overflow-y: auto;
}

.quiz-menu.hover-left .left {
  flex: 2;
  filter: brightness(1);
}
.quiz-menu.hover-left .right {
  flex: 1;
  filter: brightness(0.5);
}
.quiz-menu.hover-right .left {
  flex: 1;
  filter: brightness(0.5);
}
.quiz-menu.hover-right .right {
  flex: 2;
  filter: brightness(1);
}
</style>
