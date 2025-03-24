<template>
  <div class="admin-prescription">
    <h3>药方管理</h3>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <input v-model="searchQuery" placeholder="请输入药方名搜索" />
      <button @click="handleSearch">搜索</button>
    </div>

    <!-- 药方列表 -->
    <ul class="prescription-list">
      <li
          v-for="prescription in prescriptions"
          :key="prescription.id"
          @click="viewDetail(prescription.id)"
          class="prescription-item"
      >
        {{ prescription.name }}
      </li>
    </ul>

    <!-- 添加按钮 -->
    <button class="add-btn" @click="addNew">添加新药方</button>

    <!-- 详情弹窗 -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <button class="close-btn" @click="closeModal">×</button>

        <div v-if="!editMode">
          <h4>{{ prescriptionDetail.name_zh }} / {{ prescriptionDetail.name_en }}</h4>
          <p><strong>{{ $t('prescription.constitute') }}：</strong>{{ prescriptionDetail.constitute_zh }} / {{ prescriptionDetail.constitute_en }}</p>
          <p><strong>{{ $t('prescription.action') }}：</strong>{{ prescriptionDetail.action_zh }} / {{ prescriptionDetail.action_en }}</p>
          <p><strong>{{ $t('prescription.indication') }}：</strong>{{ prescriptionDetail.indication_zh }} / {{ prescriptionDetail.indication_en }}</p>
          <button @click="editMode = true">编辑</button>
          <button @click="handleDelete(prescriptionDetail.id)">删除</button>
        </div>

        <div v-else>
          <h4>{{ isAdding ? '添加新药方' : '编辑药方' }}</h4>
          <div class="form-group" v-for="(label, field) in formLabels" :key="field">
            <label>{{ label }}</label>
            <input v-model="editData[field]" />
          </div>
          <button @click="save">{{ isAdding ? '添加' : '保存' }}</button>
          <button @click="editMode = false">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted , watch} from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  getPrescriptions,
  searchPrescriptionsByName,
  getPrescriptionDetail,
  addPrescription,
  updatePrescription,
  deletePrescription, getPrescriptionDetailAdmin
} from '@/api/tcm/prewiki'

const route = useRoute()
const lang = route.params.lang || 'zh'

const searchQuery = ref('')
const prescriptions = ref([])
const showModal = ref(false)
const prescriptionDetail = ref({})
const editMode = ref(false)
const isAdding = ref(false)
const editData = ref({})

const formLabels = {
  name_zh: '中文名',
  name_en: '英文名',
  composition: '组成',
  usage: '用法',
  indications: '主治',
  precautions: '注意事项',
  source: '出处'
}

const fetchList = async () => {
  prescriptions.value = await getPrescriptions(lang)
}

const handleSearch = async () => {
  if (searchQuery.value.trim()) {
    prescriptions.value = await searchPrescriptionsByName(searchQuery.value, lang)
  } else {
    await fetchList()
  }
}

const viewDetail = async (id) => {
  const data = await getPrescriptionDetailAdmin(id, lang)
  console.log(data)
  if (data) {
    prescriptionDetail.value = data
    editData.value = { ...data }
    showModal.value = true
    editMode.value = false
    isAdding.value = false
  }
}

const addNew = () => {
  editData.value = {
    name_zh: '',
    name_en: '',
    composition: '',
    usage: '',
    indications: '',
    precautions: '',
    source: ''
  }
  showModal.value = true
  editMode.value = true
  isAdding.value = true
}

const save = async () => {
  let result
  if (isAdding.value) {
    result = await addPrescription(editData.value, lang)
  } else {
    result = await updatePrescription(editData.value, lang)
  }
  if (result && result.code === 0) {
    alert(result.message || '操作成功')
    showModal.value = false
    await fetchList()
  } else {
    alert(result ? result.message : '操作失败')
  }
}

const handleDelete = async (id) => {
  if (confirm('确认要删除该药方吗？')) {
    const result = await deletePrescription(id, lang)
    if (result && result.code === 0) {
      alert(result.message || '删除成功')
      showModal.value = false
      await fetchList()
    } else {
      alert(result ? result.message : '删除失败')
    }
  }
}

const closeModal = () => {
  showModal.value = false
}

onMounted(fetchList)
</script>

<style scoped>
.admin-prescription {
  padding: 20px;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.prescription-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.prescription-item {
  padding: 6px 12px;
  border: 1px solid #4CAF50;
  border-radius: 5px;
  cursor: pointer;
}

.add-btn {
  margin-top: 20px;
  padding: 10px 15px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.modal {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  padding: 20px;
  width: 90%;
  max-width: 500px;
  border-radius: 8px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 10px; right: 15px;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
}

.form-group {
  margin-bottom: 10px;
}
.form-group input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
</style>
