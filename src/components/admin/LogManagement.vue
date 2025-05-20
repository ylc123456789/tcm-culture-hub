<template>
  <div class="log-management">
    <h3>{{ t('admin.logManagement') }}</h3>
    <button class="btn" @click="loadLogs">{{ t('admin.loadLogs') }}</button>
    <button class="btn" @click="exportLogs" :disabled="!accessLogs.length && !errorLogs.length">
      {{ t('admin.exportLogs') }}
    </button>
    <button class="btn" @click="loadStats">
      {{ t('admin.loadLogStats') }}
    </button>

    <!-- 数据可视化图表 -->
    <LogStatsChart :stats="logStats" />

    <div v-if="accessLogs.length">
      <h4>{{ t('admin.accessLogs') }}</h4>
      <ul class="log-list">
        <li v-for="(line, idx) in accessLogs" :key="'a' + idx">{{ line }}</li>
      </ul>
    </div>

    <div v-if="errorLogs.length">
      <h4>{{ t('admin.errorLogs') }}</h4>
      <ul class="log-list">
        <li v-for="(line, idx) in errorLogs" :key="'e' + idx">{{ line }}</li>
      </ul>
    </div>

    <p v-if="!accessLogs.length && !errorLogs.length">{{ t('admin.noLogs') }}</p>


  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { fetchLogs, fetchLogStats } from '@/api/admin/log.js';
import LogStatsChart from '@/components/generalComponents/LogStatsChart.vue';

const { t } = useI18n();

const accessLogs = ref([]);
const errorLogs = ref([]);
const logStats = ref({});

const loadLogs = async () => {
  const result = await fetchLogs();
  if (result) {
    accessLogs.value = result.access;
    errorLogs.value = result.error;
  } else {
    accessLogs.value = [];
    errorLogs.value = [];
  }
};

const exportLogs = () => {
  const content = [
    '=== Access Logs ===',
    ...accessLogs.value,
    '',
    '=== Error Logs ===',
    ...errorLogs.value
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `server-log-${new Date().toISOString()}.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const loadStats = async () => {
  logStats.value = await fetchLogStats();
};
</script>

<style scoped>
.log-management {
  padding: 20px;
}
.btn {
  margin-right: 10px;
  padding: 8px 15px;
  background: #ba5f39;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.log-list {
  margin-top: 15px;
  padding-left: 20px;
}
.log-list li {
  line-height: 1.6;
  font-family: monospace;
}
</style>
