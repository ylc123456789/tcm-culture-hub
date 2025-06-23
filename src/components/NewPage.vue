<!-- NewPage.vue -->
<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

onMounted(async () => {
  const code = route.query.code
  if (code) {
    await axios.get(`/api/chat/oauth/callback?code=${encodeURIComponent(code)}`)
    router.push({ name: 'ChatPage' })
  }
})
</script>

