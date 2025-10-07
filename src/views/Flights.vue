<template>
  <div class="flights-view">
    <div class="page-header">
      <div class="header-content">
        <h2>航班管理</h2>
        <p class="subtitle">管理您的航班信息</p>
      </div>
      <button class="add-btn" @click="openAdd">
        <span class="btn-icon">+</span>
        <span>新增航班</span>
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>航班列表</h3>
        <div class="search-box">
          <input type="text" v-model="query" placeholder="搜索航班或城市..." @input="applyFilter" />
          <span class="search-icon">🔍</span>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>航班号</th>
              <th>出发地</th>
              <th>目的地</th>
              <th>价格 (¥)</th>
              <th>座位数</th>
              <th>可用座位</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(flight, idx) in filtered" :key="flight.flightNum || idx" class="data-row">
              <td>{{ flight.flightNum }}</td>
              <td>{{ flight.fromCity }}</td>
              <td>{{ flight.arrivCity }}</td>
              <td>¥ {{ Number(flight.price).toFixed(2) }}</td>
              <td>{{ flight.numSeats }}</td>
              <td>{{ flight.numAvail }}</td>
              <td>
                <span class="status-badge" :class="{ 'status-available': flight.numAvail > 0, 'status-unavailable': flight.numAvail <= 0 }">
                  {{ flight.numAvail > 0 ? '有座' : '已满' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="edit-btn" @click="openEdit(idx)" title="编辑">✏️</button>
                  <button class="delete-btn" @click="remove(idx)" title="删除">🗑️</button>
                </div>
              </td>
            </tr>

            <tr v-if="flights.length === 0">
              <td colspan="8" class="empty-state">
                <div class="empty-content">
                  <span class="empty-icon">✈️</span>
                  <p>暂无航班数据</p>
                  <button class="add-btn-small" @click="openAdd">添加航班</button>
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
          <h3>{{ editIndex === -1 ? '新增航班' : '修改航班信息' }}</h3>
          <button class="close-btn" @click="closeForm">×</button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label for="flightNum">航班号</label>
            <input id="flightNum" v-model="form.flightNum" :disabled="editIndex !== -1" placeholder="例如 CA1234" />
          </div>

          <div class="form-group">
            <label for="fromCity">出发地</label>
            <input id="fromCity" v-model="form.fromCity" placeholder="请输入出发城市" />
          </div>

          <div class="form-group">
            <label for="arrivCity">目的地</label>
            <input id="arrivCity" v-model="form.arrivCity" placeholder="请输入目的城市" />
          </div>

          <div class="form-group">
            <label for="price">价格 (¥)</label>
            <input id="price" v-model.number="form.price" type="number" min="0" placeholder="请输入票价" />
          </div>

          <div class="form-group">
            <label for="numSeats">座位数</label>
            <input id="numSeats" v-model.number="form.numSeats" type="number" min="0" placeholder="总座位数" />
          </div>

          <div class="form-group">
            <label for="numAvail">可用座位</label>
            <input id="numAvail" v-model.number="form.numAvail" type="number" min="0" :max="form.numSeats" placeholder="可用座位数" />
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
import { ref, computed, onMounted } from 'vue'

const flights = ref([])
const filtered = ref([])
const query = ref('')
const showForm = ref(false)
const editIndex = ref(-1)
const form = ref({ flightNum: '', price: 0, numSeats: 0, numAvail: 0, fromCity: '', arrivCity: '' })

async function fetchFlights(){
  try{
    const r = await fetch('http://localhost:8080/flights')
    if (!r.ok) throw new Error('Network response not ok')
    const data = await r.json()
    // 后端返回 {code,msg,data: [...]}
    flights.value = data.data || []
    applyFilter()
  }catch(e){
    console.warn('fetch flights failed', e)
    flights.value = []
    applyFilter()
  }
}

onMounted(fetchFlights)

function applyFilter(){
  const q = (query.value || '').trim().toLowerCase()
  if (!q) {
    filtered.value = flights.value.slice()
    return
  }
  filtered.value = flights.value.filter(f => {
    return (
      (f.flightNum || '').toLowerCase().includes(q) ||
      (f.fromCity || '').toLowerCase().includes(q) ||
      (f.arrivCity || '').toLowerCase().includes(q)
    )
  })
}

function openAdd(){
  editIndex.value = -1
  form.value = { flightNum: '', price: 0, numSeats: 0, numAvail: 0, fromCity: '', arrivCity: '' }
  showForm.value = true
}

function openEdit(index){
  editIndex.value = index
  form.value = Object.assign({}, flights.value[index])
  showForm.value = true
}

function closeForm(){
  showForm.value = false
}

async function submitForm(){
  const payload = { ...form.value }

  if (!payload.flightNum) {
    alert('请输入航班号')
    return
  }

  if (editIndex.value === -1){
    // 本地先插入
    flights.value.push(payload)
    applyFilter()
    showForm.value = false
    // 同步后端
    try{
      await fetch('http://localhost:8080/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }catch(e){
      console.warn('create flight failed', e)
    }
  }else{
    // 本地更新
    Object.assign(flights.value[editIndex.value], payload)
    applyFilter()
    showForm.value = false
    try{
      await fetch('http://localhost:8080/flights', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }catch(e){
      console.warn('update flight failed', e)
    }
  }
}

async function remove(index){
  const item = flights.value[index]
  if (!confirm(`确认删除航班 ${item.flightNum} ?`)) return
  // 本地删除
  flights.value.splice(index,1)
  applyFilter()
  // 同步后端
  try{
    await fetch(`http://localhost:8080/flights/${encodeURIComponent(item.flightNum)}`, { method: 'DELETE' })
  }catch(e){
    console.warn('delete flight failed', e)
  }
}
</script>

<style scoped>
.page-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem }
.header-content h2{font-size:1.6rem;margin:0}
.subtitle{color:var(--text-light)}
.add-btn{display:flex;align-items:center;background-color:var(--primary-color);color:white;border:none;border-radius:8px;padding:0.6rem 1rem;cursor:pointer}
.add-btn .btn-icon{margin-right:0.5rem}
.card{background:var(--card-bg);border-radius:12px;box-shadow:var(--shadow);overflow:hidden}
.card-header{display:flex;justify-content:space-between;align-items:center;padding:1rem;border-bottom:1px solid var(--border-color)}
.search-box{position:relative;width:260px}
.search-box input{width:100%;padding:0.5rem 1rem 0.5rem 2rem;border:1px solid var(--border-color);border-radius:8px}
.search-icon{position:absolute;left:0.7rem;top:50%;transform:translateY(-50%);color:var(--text-light)}
.table-container{overflow-x:auto;width:100%}
.data-table{width:100%;border-collapse:collapse;min-width:800px}
.data-table th{background-color:rgba(67,97,238,0.05);padding:0.8rem 1rem;text-align:left}
.data-table td{padding:0.8rem 1rem;border-bottom:1px solid var(--border-color)}
.status-badge{display:inline-block;padding:0.2rem 0.6rem;border-radius:16px;font-size:0.85rem}
.status-available{background:rgba(46,213,115,0.12);color:#2ed573}
.status-unavailable{background:rgba(255,71,87,0.12);color:#ff4757}
.action-buttons{display:flex;gap:0.5rem}
.edit-btn,.delete-btn{width:36px;height:36px;border-radius:6px;border:none;cursor:pointer}
.edit-btn{background:rgba(67,97,238,0.08)}
.delete-btn{background:rgba(255,71,87,0.08)}
.empty-state{text-align:center;padding:3rem}
.empty-icon{font-size:2.5rem;color:var(--text-light)}
.add-btn-small{background:var(--primary-color);color:#fff;border:none;border-radius:6px;padding:0.5rem 0.9rem}

/* 弹窗样式 */
.modal-overlay{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000}
.modal-card{background:var(--card-bg);border-radius:12px;width:92%;max-width:560px;box-shadow:0 10px 25px rgba(0,0,0,0.1)}
.modal-header{display:flex;justify-content:space-between;align-items:center;padding:1rem;border-bottom:1px solid var(--border-color)}
.modal-body{padding:1rem}
.form-group{margin-bottom:1rem}
.form-group label{display:block;margin-bottom:0.4rem}
.form-group input{width:100%;padding:0.6rem 0.8rem;border:1px solid var(--border-color);border-radius:8px}
.modal-footer{display:flex;justify-content:flex-end;gap:0.75rem;padding:1rem;border-top:1px solid var(--border-color)}
.cancel-btn{background:transparent;border:1px solid var(--border-color);padding:0.6rem 1rem;border-radius:8px}
.save-btn{background:var(--primary-color);color:#fff;border:none;padding:0.6rem 1rem;border-radius:8px}
</style>
