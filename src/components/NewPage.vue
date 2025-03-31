<template>
  <div>
    <h1>这是新页面</h1>
    <p>欢迎来到新页面！</p>

    <p>当前选中的日期: {{ selectedDate }}</p>

    <Calendar v-model:selectedDate="selectedDate" />
    <RankingList /> <!-- 在地图下方添加排名组件 -->
  </div>
</template>

<script setup>
import { ref } from "vue";
import Calendar from "@/components/generalComponents/Calendar.vue"; // 确保路径正确
import RankingList from './ranking/RankingList.vue'; // 引入排名组件

const selectedDate = ref(""); // 选中的日期
</script>
