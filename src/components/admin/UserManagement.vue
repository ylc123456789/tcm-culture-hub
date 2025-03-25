<template>
  <div class="user-management">
    <h2>{{ t('userManagement.title') }}</h2>
    <!-- 用户列表 -->
    <ul class="user-list">
      <li v-for="user in users" :key="user.id" class="user-item">
        <div class="user-info">
          <p><strong>ID:</strong> {{ user.id }} | {{ user.role }}</p>
          <p>
            <strong>{{ t('userManagement.name') }}:</strong> {{ user.username }}
          </p>
          <p>
            <strong>{{ t('userManagement.height') }}:</strong> {{ user.height }} cm,
            <strong>{{ t('userManagement.weight') }}:</strong> {{ user.weight }} kg,
            <strong>{{ t('userManagement.age') }}:</strong> {{ user.age }} {{ t('userManagement.ageUnit') }}
          </p>
          <p>
            <strong>{{ t('userManagement.password') }}:</strong> {{ user.password }}
          </p>
        </div>
        <div class="user-actions">
          <button class="edit-btn" @click="editUser(user)">{{ t('userManagement.edit') }}</button>
          <button class="delete-btn" @click="confirmDelete(user.id)">{{ t('userManagement.delete') }}</button>
        </div>
      </li>
    </ul>

    <!-- 编辑/添加用户弹窗 -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <button class="close-btn" @click="closeModal">×</button>
        <h3>
          {{ isEditing ? t('userManagement.editUser') : t('userManagement.addUser') }}
        </h3>
        <!-- 在编辑状态下显示 id（只读） -->
        <div class="form-group" v-if="isEditing">
          <label>{{ t('userManagement.id') }}：</label>
          <input type="text" v-model="editData.id" readonly />
        </div>
        <div class="form-group">
          <label>{{ t('userManagement.name') }}：</label>
          <input type="text" v-model="editData.username" />
        </div>
        <div class="form-group">
          <label>{{ t('userManagement.height') }} (cm)：</label>
          <input type="number" v-model.number="editData.height" />
        </div>
        <div class="form-group">
          <label>{{ t('userManagement.weight') }} (kg)：</label>
          <input type="number" v-model.number="editData.weight" />
        </div>
        <div class="form-group">
          <label>{{ t('userManagement.age') }}：</label>
          <input type="number" v-model.number="editData.age" />
        </div>
        <!-- 新增：角色选择框 -->
        <div class="form-group">
          <label>{{ t('userManagement.role') }}：</label>
          <select v-model="editData.role">
            <option value="admin">{{ t('userManagement.admin') }}</option>
            <option value="client">{{ t('userManagement.client') }}</option>
          </select>
        </div>
        <!-- 新增：密码字段 -->
        <div class="form-group">
          <label>{{ t('userManagement.password') }}：</label>
          <input type="password" v-model="editData.password" placeholder="留空表示不修改" />
        </div>
        <!-- 保存和取消按钮 -->
        <div class="form-actions">
          <button class="save-btn" @click="saveUser">{{ t('userManagement.save') }}</button>
          <button class="cancel-btn" @click="closeModal">{{ t('userManagement.cancel') }}</button>
        </div>
      </div>
    </div>

    <!-- 悬浮添加按钮 -->
    <button class="floating-add-btn" @click="addNewUser">+</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  getAllUsers,
  updateUser,
  deleteUser,
  createUser
} from '@/api/admin/userManagement'

const { t } = useI18n()

// 存储所有用户信息
const users = ref([])
// 控制弹窗显示
const showModal = ref(false)
// 标识当前是否处于编辑模式（编辑时为 true，否则为添加）
const isEditing = ref(false)
// 存储当前编辑/添加的用户数据
const editData = ref({})
// 保存原始密码（用于编辑时隐式传递，如果管理员未修改密码则使用原密码）
const originalPassword = ref('')

// 加载所有用户信息
const fetchUsers = async () => {
  const res = await getAllUsers()
  if (res && res.code === 0) {
    users.value = res.data
  } else {
    console.error('获取用户信息失败')
  }
}

// 编辑用户：复制用户数据到编辑表单，并保存原始密码，然后进入编辑模式
const editUser = (user) => {
  isEditing.value = true
  originalPassword.value = user.password
  // 复制用户数据，密码字段初始化为空，等待管理员输入新密码
  editData.value = { ...user, password: '' }
  showModal.value = true
}

// 添加新用户：初始化一个空的编辑数据对象（不含 id），进入添加模式
const addNewUser = () => {
  isEditing.value = false
  editData.value = {
    username: '',
    height: null,
    weight: null,
    age: null,
    role: 'client', // 默认角色为 client
    password: ''
  }
  showModal.value = true
}

// 保存用户（编辑或添加）
// 当编辑时，如果密码为空，则使用原始密码
const saveUser = async () => {
  let result
  if (isEditing.value) {
    if (!editData.value.password) {
      editData.value.password = originalPassword.value
    }
    result = await updateUser(editData.value)
  } else {
    // 添加时调用创建用户接口，新用户不包含 id
    result = await createUser(editData.value)
  }
  if (result && result.code === 0) {
    alert(result.message || t('userManagement.success'))
    showModal.value = false
    await fetchUsers()
  } else {
    alert(result ? result.message : t('userManagement.fail'))
  }
}

// 删除用户操作，传递用户 id 给后端
const confirmDelete = async (id) => {
  if (confirm(t('userManagement.confirmDelete'))) {
    const result = await deleteUser(id)
    if (result && result.code === 0) {
      alert(result.message || t('userManagement.deleteSuccess'))
      await fetchUsers()
    } else {
      alert(result ? result.message : t('userManagement.deleteFail'))
    }
  }
}

// 关闭弹窗
const closeModal = () => {
  showModal.value = false
}

onMounted(async () => {
  await fetchUsers()
})
</script>

<style scoped>
.user-management {
  padding: 20px;
}

.user-list {
  list-style: none;
  padding: 0;
  margin-bottom: 20px;
}

.user-item {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.user-info p {
  margin: 4px 0;
}

.user-actions {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.floating-add-btn {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #4CAF50;
  color: white;
  font-size: 2rem;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #404040;
  padding: 20px;
  border-radius: 5px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 15px;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
}

.form-group {
  margin-bottom: 10px;
}
.form-group label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}
.form-group input,
.form-group select {
  width: 100%;
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  justify-content: space-between;
}

.edit-btn,
.save-btn,
.cancel-btn,
.delete-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.edit-btn {
  background-color: #3498db;
  color: white;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
}

.save-btn {
  background-color: #4CAF50;
  color: white;
}

.cancel-btn {
  background-color: #e74c3c;
  color: white;
}
</style>
