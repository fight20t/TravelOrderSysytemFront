<template>
  <div class="bus-view">
    <div class="page-header">
      <div class="header-content">
        <h2>大巴车管理</h2>
        <p class="subtitle">管理您的巴士车队和路线</p>
      </div>
      <button class="add-btn" @click="openAdd">
        <span class="btn-icon">+</span>
        <span>新增巴士</span>
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>巴士车列表</h3>
        <div class="search-box">
          <input type="text" placeholder="搜索巴士..." />
          <span class="search-icon">🔍</span>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>位置</th>
              <th>价格 (¥)</th>
              <th>总数量</th>
              <th>可用数量</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(bus, idx) in buses" :key="bus.id || idx" class="data-row">
              <td>
                <div class="location-cell">
                  <span class="location-icon">📍</span>
                  <span>{{ bus.location }}</span>
                </div>
              </td>
              <td>¥ {{ bus.price.toFixed(2) }}</td>
              <td>{{ bus.numBus }}</td>
              <td>{{ bus.numAvail }}</td>
              <td>
                <span class="status-badge" :class="{ 'status-available': bus.numAvail > 0, 'status-unavailable': bus.numAvail <= 0 }">
                  {{ bus.numAvail > 0 ? '可用' : '已满' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="edit-btn" @click="openEdit(idx)" title="编辑">
                    <span>✏️</span>
                  </button>
                  <button class="delete-btn" @click="remove(idx)" title="删除">
                    <span>🗑️</span>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="buses.length === 0">
              <td colspan="6" class="empty-state">
                <div class="empty-content">
                  <span class="empty-icon">🚌</span>
                  <p>暂无巴士数据</p>
                  <button class="add-btn-small" @click="openAdd">添加巴士</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 表单弹窗 -->
    <div v-if="showForm" class="modal-overlay" @click.self="closeForm">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ editIndex === -1 ? '新增巴士' : '修改巴士信息' }}</h3>
          <button class="close-btn" @click="closeForm">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="location">位置</label>
            <input id="location" v-model="form.location" placeholder="请输入巴士位置" />
          </div>
          
          <div class="form-group">
            <label for="price">价格</label>
            <div class="input-with-icon">
              <span class="input-icon">¥</span>
              <input id="price" v-model.number="form.price" type="number" min="0" placeholder="请输入价格" />
            </div>
          </div>
          
          <div class="form-group">
            <label for="numBus">总数量</label>
            <input id="numBus" v-model.number="form.numBus" type="number" min="0" placeholder="请输入总数量" />
          </div>
          
          <div class="form-group">
            <label for="numAvail">可用数量</label>
            <input id="numAvail" v-model.number="form.numAvail" type="number" min="0" :max="form.numBus" placeholder="请输入可用数量" />
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeForm">取消</button>
          <button class="save-btn" @click="submitForm">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const buses = ref([])
const showForm = ref(false)
const editIndex = ref(-1)
const form = ref({ location: '', price: 0, numBus: 0, numAvail: 0 })

async function fetchBuses(){
  try{
    const r = await fetch('http://localhost:8080/bus')
    if (!r.ok) throw new Error('Network response not ok')
    const data = await r.json()
    buses.value = data.data || []
  }catch(e){
    console.warn('fetch bus failed, fall back to empty list', e)
    buses.value = []
  }
}

onMounted(fetchBuses)

function openAdd(){
  editIndex.value = -1
  form.value = { location: '', price: 0, numBus: 0, numAvail: 0 }
  showForm.value = true
}

function openEdit(index){
  editIndex.value = index
  form.value = Object.assign({}, buses.value[index])
  showForm.value = true
}

function closeForm(){
  showForm.value = false
}

async function submitForm(){
  const payload = { ...form.value }
  if (editIndex.value === -1){
    // 本地先添加
    const newItem = { ...payload, id: Date.now() }
    buses.value.push(newItem)
    // 尝试同步后端
    try{
      await fetch('http://localhost:8080/bus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }catch(e){
      console.warn('create bus failed', e)
    }
  }else{
    // 本地更新
    Object.assign(buses.value[editIndex.value], payload)
    // 尝试同步后端
    try{
      const id = buses.value[editIndex.value].id
      await fetch(`http://localhost:8080/bus/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }catch(e){
      console.warn('update bus failed', e)
    }
  }
  showForm.value = false
}

async function remove(index){
  const item = buses.value[index]
  // 本地删除
  buses.value.splice(index,1)
  // 尝试同步后端
  try{
    const id = item.id
    await fetch(`http://localhost:8080/bus/${id}`, { method: 'DELETE' })
  }catch(e){
    console.warn('delete bus failed', e)
  }
}
</script>

<style scoped>
.bus-view {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-content h2 {
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-light);
  font-size: 1rem;
}

.add-btn {
  display: flex;
  align-items: center;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.7rem 1.2rem;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.add-btn:hover {
  background-color: var(--secondary-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.btn-icon {
  font-size: 1.2rem;
  margin-right: 0.5rem;
}

.card {
  background-color: var(--card-bg);
  border-radius: 12px;
  box-shadow: var(--shadow);
  overflow: hidden;
  margin-bottom: 2rem;
  width: 100%;
  max-width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 1rem;
}

.card-header h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-color);
  margin: 0;
}

.search-box {
  position: relative;
  width: 250px;
}

.search-box input {
  width: 100%;
  padding: 0.6rem 1rem 0.6rem 2.5rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.9rem;
  transition: var(--transition);
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.1);
}

.search-icon {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
}

.table-container {
  overflow-x: auto;
  width: 100%;
  max-width: 100%;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px; /* 确保在小屏幕上可以滚动查看 */
}

.data-table th {
  background-color: rgba(67, 97, 238, 0.05);
  color: var(--text-color);
  font-weight: 600;
  text-align: left;
  padding: 1rem 1.5rem;
  font-size: 0.9rem;
}

.data-table td {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
}

.data-row {
  transition: var(--transition);
}

.data-row:hover {
  background-color: rgba(67, 97, 238, 0.03);
}

.location-cell {
  display: flex;
  align-items: center;
}

.location-icon {
  margin-right: 0.5rem;
  font-size: 1.1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-available {
  background-color: rgba(46, 213, 115, 0.15);
  color: #2ed573;
}

.status-unavailable {
  background-color: rgba(255, 71, 87, 0.15);
  color: #ff4757;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.edit-btn, .delete-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: var(--transition);
}

.edit-btn {
  background-color: rgba(67, 97, 238, 0.1);
}

.edit-btn:hover {
  background-color: var(--primary-color);
  color: white;
}

.delete-btn {
  background-color: rgba(255, 71, 87, 0.1);
}

.delete-btn:hover {
  background-color: #ff4757;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 3rem 0;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.empty-icon {
  font-size: 3rem;
  color: var(--text-light);
}

.add-btn-small {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition);
}

.add-btn-small:hover {
  background-color: var(--secondary-color);
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background-color: var(--card-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  animation: modalFadeIn 0.3s ease;
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-light);
  cursor: pointer;
  transition: var(--transition);
}

.close-btn:hover {
  color: var(--accent-color);
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--text-color);
}

.form-group input {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 1rem;
  transition: var(--transition);
}

.form-group input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.1);
}

.input-with-icon {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
}

.input-with-icon input {
  padding-left: 2.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid var(--border-color);
}

.cancel-btn, .save-btn {
  padding: 0.7rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
}

.cancel-btn {
  background-color: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-color);
}

.cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.save-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.save-btn:hover {
  background-color: var(--secondary-color);
}
</style>

<style scoped>
.bus-header{display:flex;justify-content:space-between;align-items:center}
.bus-table{width:100%;border-collapse:collapse;margin-top:12px}
.bus-table th, .bus-table td{border:1px solid #e8e8e8;padding:8px;text-align:left}
button{margin-right:8px}
.overlay{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center}
.form-card{background:#fff;padding:16px;border-radius:6px;min-width:320px}
.form-card label{display:block;margin-bottom:8px}
.form-actions{display:flex;justify-content:flex-end;margin-top:12px}
</style>