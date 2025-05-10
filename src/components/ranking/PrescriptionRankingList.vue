<template>
  <div class="ranking-list">
    <h2>{{ $t('ranking.prescriptionTitle') }}</h2>
    <ul v-if="rankingData.length">
      <li v-for="(user, index) in rankingData" :key="user.username">
        <img :src="user.avatar" alt="avatar" class="avatar" />
        <span class="rank">{{ index + 1 }}</span>
        <span class="username">{{ user.username }}</span>
        <span class="accuracy">
          {{ $t('ranking.accuracyLabel') }}: {{ user.accuracy }}%
        </span>
        <span class="score">
          {{ $t('ranking.scoreLabel') }}: {{ user.score }}
        </span>
      </li>
    </ul>
    <p v-else>
      {{ $t('ranking.noData') }}
    </p>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { fetchPrescriptionRankingData } from '@/api/tcm/ranking.js';

export default {
  name: 'PrescriptionRankingList',
  setup() {
    const rankingData = ref([]);
    const loadRanking = async () => {
      rankingData.value = await fetchPrescriptionRankingData();
    };
    onMounted(loadRanking);
    return { rankingData };
  }
};
</script>

<style scoped>
/* 默认（浅色模式） */
.ranking-list {
  width: 100%;
  max-width: 400px;
  margin: auto;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  background-color: rgba(172, 145, 94, 0.7); /* 默认浅灰色 */
  color: #333; /* 默认文字颜色 */
}

/* 新增头像样式 */
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 8px;
}

/* 深色模式 */
@media (prefers-color-scheme: dark) {
  .ranking-list {
    background-color: rgba(172, 145, 94, 0.7); /* 更亮一些的灰色 */
    color: #fff; /* 让文字变白，提高对比度 */
  }

  li {
    border-bottom: 1px solid rgba(255, 255, 255, 0.2); /* 让分割线也更适合深色模式 */
  }
}

h2 {
  text-align: center;
  margin-bottom: 10px;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border-bottom: 1px solid #ddd;
}
.rank {
  font-weight: bold;
  color: #ff9800;
}
.username {
  flex: 1;
  text-align: center;
}
.accuracy {
  font-weight: bold;
}
</style>
