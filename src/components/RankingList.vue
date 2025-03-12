<template>
  <div class="ranking-list">
    <h2>{{ $t('ranking.title') }}</h2>
    <ul v-if="rankingData.length">
      <li v-for="(user, index) in rankingData" :key="user.username">
        <span class="rank">{{ index + 1 }}</span>
        <span class="username">{{ user.username }}</span>
        <span class="accuracy">{{ user.accuracy }}%</span>
      </li>
    </ul>
    <p v-else>
      {{ $t('ranking.noData') }}
    </p>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { fetchRankingData } from '@/api/tcm/ranking.js';

export default {
  name: 'RankingList',
  setup() {
    const rankingData = ref([]);

    const loadRanking = async () => {
      rankingData.value = await fetchRankingData();
    };

    onMounted(loadRanking);

    return {
      rankingData
    };
  }
};
</script>

<style scoped>
.ranking-list {
  width: 100%;
  max-width: 400px;
  margin: auto;
  background: #303030;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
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
