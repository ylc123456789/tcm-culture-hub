<template>
  <div>
    <h1>这是新页面</h1>
    <p>欢迎来到新页面！</p>

    <p>当前选中的日期: {{ selectedDate }}</p>

    <Calendar v-model:selectedDate="selectedDate" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import Calendar from "@/components/Calendar.vue"; // 确保路径正确

const selectedDate = ref(""); // 选中的日期
</script>
