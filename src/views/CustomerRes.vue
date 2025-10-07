<template>
  <div class="customer-res-view">
    <div class="page-header">
      <div class="header-content">
        <h2>查询客户旅行线路</h2>
        <p class="subtitle">输入客户姓名，查看其预订的航班线路并检查是否完整</p>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>查询线路</h3>
      </div>
      <div class="card-body">
        <div class="search-form">
          <div class="form-group">
            <label for="custName">客户姓名</label>
            <div class="input-with-button">
              <input id="custName" v-model="custName" placeholder="请输入客户姓名（例如 张三）" @keyup.enter="queryCustomerRes" />
              <button class="search-btn" @click="queryCustomerRes">🔍 查询</button>
            </div>
          </div>
        </div>

        <div class="result" v-if="fetched">
          <div class="status-row">
            <span class="status-label">完整性：</span>
            <span class="status-value" :class="{ 'ok': result.isComplete, 'bad': !result.isComplete }">
              {{ result.isComplete ? '完整' : '不完整' }}
            </span>
            <span class="reason" v-if="result.reason">（{{ result.reason }}）</span>
          </div>

          <div class="flights-table">
            <table class="data-table">
              <thead>
                <tr>
                  <th>航班号</th>
                  <th>出发地</th>
                  <th>目的地</th>
                  <th>价格 (¥)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(f, idx) in result.flights" :key="f.flightNum || idx">
                  <td>{{ f.flightNum }}</td>
                  <td>{{ f.fromCity }}</td>
                  <td>{{ f.arrivCity }}</td>
                  <td>{{ f.price ? '¥ ' + Number(f.price).toFixed(2) : '-' }}</td>
                </tr>
                <tr v-if="result.flights.length === 0">
                  <td colspan="4" class="empty-state">该客户没有航班预订记录</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="missing" v-if="result.missingFlights && result.missingFlights.length">
            <h4>缺失航班信息</h4>
            <ul>
              <li v-for="m in result.missingFlights" :key="m">{{ m }}</li>
            </ul>
          </div>
        </div>

        <div class="empty-state" v-else>
          <p>请输入客户姓名并点击查询以查看线路完整性</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const custName = ref('')
const fetched = ref(false)
const result = ref({ flights: [], isComplete: true, reason: '', missingFlights: [] })

async function queryCustomerRes(){
  const name = (custName.value || '').trim()
  if (!name) { alert('请输入客户姓名'); return }
  try{
    const res = await axios.get(`http://localhost:8080/reservations/customerres?custName=${encodeURIComponent(name)}`)
    if (res.data && res.data.code === 1) {
      const d = res.data.data || {}
      result.value.flights = d.flights || []
      result.value.isComplete = !!d.isComplete
      result.value.reason = d.reason || ''
      result.value.missingFlights = d.missingFlights || []
    } else {
      alert('查询失败：' + (res.data && res.data.msg ? res.data.msg : '未知错误'))
      result.value = { flights: [], isComplete: false, reason: '查询失败', missingFlights: [] }
    }
  }catch(e){
    console.error('query customer res failed', e)
    alert('查询出错，请稍后重试')
    result.value = { flights: [], isComplete: false, reason: '请求错误', missingFlights: [] }
  }
  fetched.value = true
}
</script>

<style scoped>
.customer-res-view{padding:0}
.customer-res-view .card { width: 100%; max-width: 100%; }
.page-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem}
.header-content h2{font-size:1.6rem;margin:0}
.subtitle{color:var(--text-light)}
.card{background:var(--card-bg);border-radius:12px;box-shadow:var(--shadow);overflow:hidden}
.card-header{padding:1rem;border-bottom:1px solid var(--border-color)}
.card-body{padding:1rem}
.search-form{display:flex;gap:1rem}
.form-group{flex:1}
.input-with-button{display:flex;gap:0.5rem}
.input-with-button input{flex:1;padding:0.6rem;border:1px solid var(--border-color);border-radius:6px}
.search-btn{background:var(--primary-color);color:#fff;border:none;padding:0.5rem 0.9rem;border-radius:6px}
.result{margin-top:1rem}
.status-row{display:flex;align-items:center;gap:0.5rem}
.status-value.ok{color:#2ed573;font-weight:600}
.status-value.bad{color:#ff4757;font-weight:600}
.data-table{width:100%;border-collapse:collapse;margin-top:1rem}
.data-table th{background:rgba(67,97,238,0.05);padding:0.6rem;text-align:left}
.data-table td{padding:0.6rem;border-bottom:1px solid var(--border-color)}
.empty-state{padding:1.5rem;text-align:center;color:var(--text-light)}
.missing{margin-top:1rem}
.missing ul{margin:0;padding-left:1.2rem}
</style>
