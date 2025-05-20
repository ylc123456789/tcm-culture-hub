<template>
  <div class="log-management">
    <h3>{{ t('admin.logManagement') }}</h3>
    <button class="btn" @click="loadLogs">{{ t('admin.loadLogs') }}</button>
    <button class="btn" @click="exportLogs" :disabled="!accessLogs.length && !errorLogs.length">
      {{ t('admin.exportLogs') }}
    </button>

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
// Importing necessary functions and modules
import { ref } from 'vue' // The `ref` function is used to define reactive variables.
import { useI18n } from 'vue-i18n' // The `useI18n` function is used for internationalization support.
import { fetchLogs } from '@/api/admin/log.js' // Importing a function to fetch logs from the API.

const { t } = useI18n() // Destructuring the `t` function from `useI18n` for translations.
const accessLogs = ref([]) // Defining a reactive variable to store access logs.
const errorLogs = ref([]) // Defining a reactive variable to store error logs.

const loadLogs = async () => {
  // Function to load logs from the server
  const result = await fetchLogs() // Fetch logs using the `fetchLogs` API function.
  if (result) {
    // If logs are successfully fetched, update the reactive variables.
    accessLogs.value = result.access // Assign the fetched access logs to the `accessLogs` variable.
    errorLogs.value = result.error // Assign the fetched error logs to the `errorLogs` variable.
  } else {
    // If the fetch fails or no logs are returned, reset the variables to empty arrays.
    accessLogs.value = []
    errorLogs.value = []
  }
}

const exportLogs = () => {
  // Function to export logs as a text file
  const content = [
    '=== Access Logs ===', // Add a header for access logs.
    ...accessLogs.value, // Append the access logs.
    '', // Add a blank line for separation.
    '=== Error Logs ===', // Add a header for error logs.
    ...errorLogs.value // Append the error logs.
  ].join('\n') // Combine all content into a single string with line breaks.

  // Create a Blob object for the text content.
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })

  // Create a temporary link element for downloading the file.
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob) // Generate a URL for the Blob object.
  link.download = `server-log-${new Date().toISOString()}.txt` // Set the filename with a timestamp.

  link.click() // Programmatically trigger a click on the link to initiate the download.

  URL.revokeObjectURL(link.href) // Revoke the Blob URL to free resources.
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
