<template>
  <div>
    <h1>这是新页面</h1>
    <p>欢迎来到新页面！</p>

    <p>当前选中的日期: {{ selectedDate }}</p>

    <Calendar v-model:selectedDate="selectedDate" />
    <RankingList /> <!-- Add the ranking component below the map -->
  </div>
</template>

<script setup>
import {ref} from "vue";
import Calendar from "@/components/generalComponents/Calendar.vue"; // Ensure the path is correct
import RankingList from './ranking/RankingList.vue'; // Import the ranking component

const selectedDate = ref(""); // Selected Date
</script>
