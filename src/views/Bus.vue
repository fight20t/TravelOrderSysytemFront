<template>
  <ListPageLayout>
    <template #title>巴士管理</template>
    <template #subtitle>管理您的巴士车队和路线</template>
    <template #actions>
      <button class="add-btn" @click="openAdd">
        <span class="btn-icon">+</span>
        <span>新增巴士</span>
      </button>
    </template>

    <template #cardTitle>巴士车列表</template>
    <template #search>
      <input type="text" placeholder="搜索巴士..." />
      <span class="search-icon">🔍</span>
    </template>

    <template #table>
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
    </template>

    <template #modals>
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
    </template>
  </ListPageLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ListPageLayout from '@/components/ListPageLayout.vue'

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
.location-cell{display:flex;align-items:center}
.location-icon{margin-right:0.5rem}
.status-badge{display:inline-block;padding:0.3rem 0.8rem;border-radius:20px;font-size:0.8rem;font-weight:500}
.status-available{background-color:rgba(46,213,115,0.15);color:#2ed573}
.status-unavailable{background-color:rgba(255,71,87,0.15);color:#ff4757}
.empty-content{display:flex;flex-direction:column;align-items:center;gap:1rem}
.empty-icon{font-size:3rem;color:var(--text-light)}
.input-with-icon{position:relative}
.input-icon{position:absolute;left:1rem;top:50%;transform:translateY(-50%);color:var(--text-light)}
.input-with-icon input{padding-left:2.5rem}
</style>