<template>
  <div class="calendar">
    <div class="header">
      <button @click="prevMonth">«</button>
      <span>{{ currentYear }} 年 {{ currentMonth + 1 }} 月</span>
      <button @click="nextMonth">»</button>
    </div>
    <div class="weekdays">
      <div v-for="day in weekdays" :key="day">{{ day }}</div>
    </div>
    <div class="days">
      <div v-for="day in calendarDays" :key="day.date"
           :class="{ today: isToday(day.date), selected: day.date === selectedDate }"
           @click="selectDate(day.date)">
        {{ day.day }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits } from "vue";

// 父组件可传 `selectedDate`
const props = defineProps({
  selectedDate: String, // 选中的日期
});

const emit = defineEmits(["update:selectedDate"]);

const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth());

const weekdays = ["日", "一", "二", "三", "四", "五", "六"];

const calendarDays = computed(() => {
  const firstDay = new Date(currentYear.value, currentMonth.value, 1).getDay();
  const totalDays = new Date(currentYear.value, currentMonth.value + 1, 0).getDate();
  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push({ day: "", date: null });
  }
  for (let i = 1; i <= totalDays; i++) {
    days.push({ day: i, date: `${currentYear.value}-${currentMonth.value + 1}-${i}` });
  }
  return days;
});

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentYear.value--;
    currentMonth.value = 11;
  } else {
    currentMonth.value--;
  }
};

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentYear.value++;
    currentMonth.value = 0;
  } else {
    currentMonth.value++;
  }
};

const selectDate = (date) => {
  if (date) {
    emit("update:selectedDate", date); // 触发父组件更新
  }
};

const isToday = (date) => {
  const today = new Date();
  return date === `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
};
</script>

<style scoped>
.calendar {
  width: 300px;
  text-align: center;
}
.header {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  font-size: 18px;
}
.weekdays, .days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
.days div {
  padding: 10px;
  cursor: pointer;
  border-radius: 5px;
}
.today {
  background-color: #ff6600;
}
.selected {
  background-color: #00f;
  color: white;
}
</style>
