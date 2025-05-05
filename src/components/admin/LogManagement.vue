<template>
  <div class="log-management">
    <h3>{{ t('admin.logManagement') }}</h3>
    <button class="btn" @click="loadLogs">{{ t('admin.loadLogs') }}</button>
    <button class="btn" @click="exportLogs" :disabled="!logs.length">
      {{ t('admin.exportLogs') }}
    </button>
    <ul v-if="logs.length" class="log-list">
      <li v-for="(line, idx) in logs" :key="idx">{{ line }}</li>
    </ul>
    <p v-else>{{ t('admin.noLogs') }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { fetchLogs } from '@/api/admin/log.js'

const { t } = useI18n()
const logs = ref([])

const loadLogs = async () => {
  const result = await fetchLogs()
  logs.value = result || []
}

const exportLogs = () => {
  const blob = new Blob([logs.value.join('\n')], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `server-log-${new Date().toISOString()}.txt`
  link.click()
  URL.revokeObjectURL(link.href)
}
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
