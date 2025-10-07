<template>
  <div class="reservations-view">
    <div class="page-header">
      <div class="header-content">
        <h2>预订管理</h2>
        <p class="subtitle">查询和管理客户的巴士、酒店和航班预订信息</p>
      </div>
      <button class="add-btn" @click="openAddForm">
        <span class="btn-icon">+</span>
        <span>新增预订</span>
      </button>
    </div>

    <!-- 查询表单 -->
    <div class="card">
      <div class="card-header">
        <h3>查询预订</h3>
      </div>
      <div class="card-body">
        <div class="search-form">
          <div class="form-group">
            <label for="resvType">预订类型</label>
            <select id="resvType" v-model="searchForm.resvType">
              <option :value="3">巴士预订</option>
              <option :value="2">酒店预订</option>
              <option :value="1">航班预订</option>
            </select>
          </div>
          <div class="form-group">
            <label for="custName">客户名称</label>
            <div class="input-with-button">
              <input 
                id="custName" 
                v-model="searchForm.custName" 
                placeholder="请输入客户名称" 
                @keyup.enter="searchReservations"
              />
              <button class="search-btn" @click="searchReservations">
                <span>🔍 查询</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 预订列表 -->
    <div class="card" v-if="reservations.length > 0 || hasSearched">
      <div class="card-header">
        <h3>预订列表</h3>
        <span class="badge" v-if="reservations.length > 0">共 {{ reservations.length }} 条预订</span>
      </div>

      <div class="table-container">
        <table class="data-table" v-if="reservations.length > 0">
          <thead>
            <tr>
              <th>客户名称</th>
              <th>预订信息</th>
              <th>预订类型</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(reservation, idx) in reservations" :key="idx" class="data-row">
              <td>
                <div class="customer-cell">
                  <span class="customer-icon">👤</span>
                  <span>{{ reservation.custName }}</span>
                </div>
              </td>
              <td>
                <template v-if="reservation.resvType === 1">
                  <!-- 航班：展示航班号与航线，如果有航班信息则展示更多详情 -->
                  <span>{{ getFlightDisplay(reservation.resvKey) }}</span>
                </template>
                <template v-else>
                  <span>{{ reservation.resvKey }}</span>
                </template>
              </td>
              <td>
                <span class="type-badge" :class="{'bus-badge': reservation.resvType === 3, 'hotel-badge': reservation.resvType === 2, 'flight-badge': reservation.resvType === 1}">
                  {{ reservation.resvType === 3 ? '巴士' : reservation.resvType === 2 ? '酒店' : reservation.resvType === 1 ? '航班' : '未知' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="delete-btn" @click="cancelReservation(reservation)" title="取消预订">
                    <span>🗑️</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="empty-state" v-else-if="hasSearched">
          <div class="empty-content">
            <span class="empty-icon">🔍</span>
            <p>未找到该客户的预订记录</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增预订表单弹窗 -->
    <div v-if="showAddForm" class="modal-overlay" @click.self="closeAddForm">
      <div class="modal-card">
        <div class="modal-header">
          <h3>新增预订</h3>
          <button class="close-btn" @click="closeAddForm">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="newResvType">预订类型</label>
            <select id="newResvType" v-model="newReservation.resvType">
              <option :value="3">巴士预订</option>
              <option :value="2">酒店预订</option>
              <option :value="1">航班预订</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="newCustName">客户名称</label>
            <input id="newCustName" v-model="newReservation.custName" placeholder="请输入客户名称" />
          </div>
          
          <div class="form-group">
            <label for="resvKey">预订目标</label>
            <!-- 如果是航班，则提供下拉选择航班，否则文本输入（城市或酒店名） -->
            <template v-if="newReservation.resvType == 1">
              <select id="resvKey" v-model="newReservation.resvKey">
                <option value="" disabled>请选择航班</option>
                <option v-for="f in flightsList" :key="f.flightNum" :value="f.flightNum">
                  {{ f.flightNum }} — {{ f.fromCity }} → {{ f.arrivCity }} (¥{{ f.price }})
                </option>
              </select>
            </template>
            <template v-else-if="newReservation.resvType == 3">
              <input id="resvKey" v-model="newReservation.resvKey" placeholder="请输入预订城市" />
            </template>
            <template v-else>
              <input id="resvKey" v-model="newReservation.resvKey" placeholder="请输入酒店名称" />
            </template>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeAddForm">取消</button>
          <button class="save-btn" @click="addReservation">提交预订</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';

export default {
  setup() {
    const reservations = ref([]);
    const hasSearched = ref(false);
    const searchForm = reactive({
      custName: '',
      resvType: 3 // 默认为巴士预订
    });
    const showAddForm = ref(false);
    const newReservation = reactive({
      custName: '',
      resvType: 3, // 默认巴士
      resvKey: ''
    });
    const flightsList = ref([])

    // 拉取航班列表以便新增航班预订时选择
    const fetchFlightsList = async () => {
      try{
        const res = await axios.get('http://localhost:8080/flights')
        if (res.data && res.data.code === 1) {
          flightsList.value = res.data.data || []
        } else if (res.data && res.data.data) {
          flightsList.value = res.data.data || []
        }
      }catch(e){
        console.warn('fetch flights list failed', e)
        flightsList.value = []
      }
    }

    onMounted(() => {
      fetchFlightsList()
    })

    // 查询客户的预订
    const searchReservations = async () => {
      try {
        // 构建请求 URL：始终包含 resvType，只有在 custName 非空时才添加查询参数
        let url = `http://localhost:8080/reservations?resvType=${searchForm.resvType}`;
        const name = (searchForm.custName || '').trim();
        if (name !== '') {
          url += `&custName=${encodeURIComponent(name)}`;
        }

        const response = await axios.get(url);
        if (response.data.code === 1) {
          reservations.value = response.data.data || [];
        } else {
          console.error('查询预订失败:', response.data.msg);
          alert(`查询失败: ${response.data.msg}`);
        }
        hasSearched.value = true;
      } catch (error) {
        console.error('查询预订错误:', error);
        alert('查询失败，请稍后重试');
      }
    };

    // 打开新增预订表单
    const openAddForm = () => {
      newReservation.custName = '';
      newReservation.resvKey = '';
      showAddForm.value = true;
    };

    // 关闭新增预订表单
    const closeAddForm = () => {
      showAddForm.value = false;
    };

    // 新增巴士预订
    const addReservation = async () => {
      // 表单验证
      if (!newReservation.custName) {
        alert('请输入客户名称');
        return;
      }
      if (!newReservation.resvKey) {
        if (Number(newReservation.resvType) === 1) {
          alert('请选择航班');
        } else if (Number(newReservation.resvType) === 3) {
          alert('请输入预订城市');
        } else {
          alert('请输入酒店名称');
        }
        return;
      }

      try {
        const response = await axios.post('http://localhost:8080/reservations', newReservation);
        if (response.data.code === 1) {
          alert('预订成功');
          closeAddForm();
          // 如果当前已经进行了搜索并且搜索类型与新增预订类型一致，则刷新查询结果
          if (hasSearched.value && Number(searchForm.resvType) === Number(newReservation.resvType)) {
            searchReservations();
           }
          // 如果新增的是航班预订，刷新航班列表以确保可用座位等信息同步
          if (Number(newReservation.resvType) === 1) {
            fetchFlightsList()
          }
        } else {
          alert(`预订失败: ${response.data.msg}`);
        }
      } catch (error) {
        console.error('新增预订错误:', error);
        alert('预订失败，请稍后重试');
      }
    };

    // 取消预订
    const cancelReservation = async (reservation) => {
      const typeText = reservation.resvType === 3 ? '巴士' : '酒店';
      const typeTextFull = reservation.resvType === 1 ? '航班' : typeText;
      if (!confirm(`确定要取消 ${reservation.custName} 在 ${reservation.resvKey} 的${typeText}预订吗？`)) {
        return;
      }

      try {
        const response = await axios.delete(`http://localhost:8080/reservations?resvType=${reservation.resvType}&custName=${encodeURIComponent(reservation.custName)}&resvKey=${encodeURIComponent(reservation.resvKey)}`);
        if (response.data.code === 1) {
          alert('取消预订成功');
          // 刷新查询结果
          searchReservations();
          // 如果取消的是航班预订，刷新航班列表
          if (Number(reservation.resvType) === 1) {
            fetchFlightsList()
          }
         } else {
          alert(`取消预订失败: ${response.data.msg}`);
        }
      } catch (error) {
        console.error('取消预订错误:', error);
        alert('取消预订失败，请稍后重试');
      }
    };

    // 根据 flightNum 返回展示文本
    const getFlightDisplay = (flightNum) => {
      if (!flightNum) return ''
      const f = flightsList.value.find(x => x.flightNum === flightNum)
      if (!f) return flightNum
      return `${f.flightNum} (${f.fromCity} → ${f.arrivCity})`
    }

    return {
      reservations,
      hasSearched,
      searchForm,
      showAddForm,
      newReservation,
      flightsList,
      searchReservations,
      openAddForm,
      closeAddForm,
      addReservation,
      cancelReservation,
      getFlightDisplay
    };
  }
}
</script>

<style scoped>
.reservations-view {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-content h2 {
  font-size: 1.8rem;
  color: var(--text-color);
  margin-bottom: 0.3rem;
}

.subtitle {
  color: var(--text-light);
  font-size: 0.9rem;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.6rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition);
}

.add-btn:hover {
  background-color: var(--primary-light);
  transform: translateY(-2px);
}

.btn-icon {
  font-size: 1.1rem;
  font-weight: bold;
}

.card {
  background: var(--card-bg);
  border-radius: 8px;
  box-shadow: var(--shadow);
  margin-bottom: 1.5rem;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 1rem;
}

.card-header h3 {
  font-size: 1.2rem;
  color: var(--text-color);
  margin: 0;
}

.card-body {
  padding: 1.5rem;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-end;
}

.form-group {
  margin-bottom: 1.2rem;
  flex: 1;
  min-width: 250px;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--text-color);
}

.form-group input, .form-group select {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 0.9rem;
}

.input-with-button {
  display: flex;
  gap: 0.5rem;
}

.input-with-button input {
  flex: 1;
}

.search-btn {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0 1.2rem;
  cursor: pointer;
  transition: var(--transition);
  white-space: nowrap;
}

.search-btn:hover {
  background-color: var(--primary-light);
}

.badge {
  background-color: rgba(67, 97, 238, 0.1);
  color: var(--primary-color);
  padding: 0.3rem 0.8rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 500;
}

.table-container {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px;
}

.data-table th {
  background-color: rgba(67, 97, 238, 0.05);
  text-align: left;
  padding: 0.8rem 1.5rem;
  font-weight: 600;
  color: var(--text-color);
  font-size: 0.9rem;
}

.data-table td {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-color);
}

.data-row:hover {
  background-color: rgba(67, 97, 238, 0.02);
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.customer-icon {
  color: var(--primary-color);
}

.type-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 500;
}

.bus-badge {
  background-color: rgba(46, 213, 115, 0.15);
  color: #2ed573;
}

.hotel-badge {
  background-color: rgba(67, 97, 238, 0.15);
  color: #4361ee;
}

.flight-badge {
  background: rgba(67, 97, 238, 0.1);
  color: var(--primary-color);
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.3rem;
  border-radius: 4px;
  transition: var(--transition);
}

.delete-btn:hover {
  background-color: rgba(255, 71, 87, 0.1);
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.empty-icon {
  font-size: 2.5rem;
  color: var(--text-light);
  opacity: 0.5;
}

.empty-content p {
  color: var(--text-light);
  margin: 0;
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
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

/* .modal-card {
  background: var(--card-bg);
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  animation: slideIn 0.3s ease;
} */
 .modal-card {
  background-color: var(--card-bg);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  animation: modalFadeIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-color);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-light);
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border-color);
}

.cancel-btn {
  background-color: #f1f2f6;
  color: var(--text-color);
  border: none;
  border-radius: 4px;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
  transition: var(--transition);
}

.cancel-btn:hover {
  background-color: #dfe4ea;
}

.save-btn {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
  transition: var(--transition);
}

.save-btn:hover {
  background-color: var(--primary-light);
}
</style>