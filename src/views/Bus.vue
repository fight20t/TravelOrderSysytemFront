<template>
  <div class="bus-view">
    <div class="bus-header">
      <h2>大巴车列表</h2>
      <button @click="openAdd">新增</button>
    </div>

    <table class="bus-table">
      <thead>
        <tr>
          <th>位置</th>
          <th>价格</th>
          <th>总数量</th>
          <th>可用数量</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(bus, idx) in buses" :key="bus.id || idx">
          <td>{{ bus.location }}</td>
          <td>{{ bus.price }}</td>
          <td>{{ bus.numBus }}</td>
          <td>{{ bus.numAvail }}</td>
          <td>
            <button @click="openEdit(idx)">修改</button>
            <button @click="remove(idx)">删除</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="showForm" class="overlay">
      <div class="form-card">
        <h3>{{ editIndex === -1 ? '新增巴士' : '修改巴士' }}</h3>
        <label>位置<input v-model="form.location" /></label>
        <label>价格<input v-model.number="form.price" type="number" /></label>
        <label>总数量<input v-model.number="form.numBus" type="number" /></label>
        <label>可用数量<input v-model.number="form.numAvail" type="number" /></label>

        <div class="form-actions">
          <button @click="submitForm">保存</button>
          <button @click="closeForm">取消</button>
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
.bus-header{display:flex;justify-content:space-between;align-items:center}
.bus-table{width:100%;border-collapse:collapse;margin-top:12px}
.bus-table th, .bus-table td{border:1px solid #e8e8e8;padding:8px;text-align:left}
button{margin-right:8px}
.overlay{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center}
.form-card{background:#fff;padding:16px;border-radius:6px;min-width:320px}
.form-card label{display:block;margin-bottom:8px}
.form-actions{display:flex;justify-content:flex-end;margin-top:12px}
</style>