<template>
  <div class="hotel-view">
    <div class="page-header">
      <div class="header-content">
        <h2>酒店管理</h2>
        <p class="subtitle">管理您的酒店信息和服务</p>
      </div>
      <button class="add-btn" @click="openAddForm">
        <span class="btn-icon">+</span>
        <span>新增酒店</span>
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>酒店列表</h3>
        <div class="search-box">
          <input type="text" v-model="searchQuery" placeholder="搜索酒店..." @input="filterHotels" />
          <span class="search-icon">🔍</span>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>城市</th>
              <th>价格 (¥/晚)</th>
              <th>总房间数</th>
              <th>可用房间数</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(hotel, idx) in filteredHotels" :key="idx" class="data-row">
              <td>
                <div class="hotel-cell">
                  <span class="hotel-icon">🏨</span>
                  <span>{{ hotel.location }}</span>
                </div>
              </td>
              <td>¥ {{ hotel.price.toFixed(2) }}</td>
              <td>{{ hotel.numRooms }}</td>
              <td>{{ hotel.numAvail }}</td>
              <td>
                <span class="status-badge" :class="{ 'status-available': hotel.numAvail > 0, 'status-unavailable': hotel.numAvail <= 0 }">
                  {{ hotel.numAvail > 0 ? '可用' : '已满' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="edit-btn" @click="openEditForm(hotel)">
                    <span>✏️</span>
                  </button>
                  <button class="delete-btn" @click="confirmDelete(hotel)">
                    <span>🗑️</span>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredHotels.length === 0">
              <td colspan="6" class="empty-state">
                <div class="empty-message">
                  <span class="empty-icon">📭</span>
                  <span>暂无酒店数据</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 添加酒店表单 -->
    <div class="modal" v-if="showAddForm">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditing ? '编辑酒店' : '新增酒店' }}</h3>
          <button class="close-btn" @click="closeForm">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>城市</label>
            <input type="text" v-model="hotelForm.location" placeholder="请输入城市" />
          </div>
          <div class="form-group">
            <label>价格 (¥/晚)</label>
            <input type="number" v-model="hotelForm.price" placeholder="请输入价格" />
          </div>
          <div class="form-group">
            <label>总房间数</label>
            <input type="number" v-model="hotelForm.numRooms" placeholder="请输入总房间数" />
          </div>
          <div class="form-group">
            <label>可用房间数</label>
            <input type="number" v-model="hotelForm.numAvail" placeholder="请输入可用房间数" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeForm">取消</button>
          <button class="save-btn" @click="saveHotel">保存</button>
        </div>
      </div>
    </div>

    <!-- 删除确认对话框 -->
    <div class="modal" v-if="showDeleteConfirm">
      <div class="modal-content confirm-dialog">
        <div class="modal-header">
          <h3>确认删除</h3>
          <button class="close-btn" @click="showDeleteConfirm = false">×</button>
        </div>
        <div class="modal-body">
          <p>您确定要删除酒店 "{{ hotelToDelete?.name }}" 吗？此操作不可撤销。</p>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showDeleteConfirm = false">取消</button>
          <button class="delete-confirm-btn" @click="deleteHotel">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

// 酒店数据
const hotels = ref([]);
const filteredHotels = ref([]);
const searchQuery = ref('');

// 表单状态
const showAddForm = ref(false);
const isEditing = ref(false);
const hotelForm = ref({
  location: '',
  price: 0,
  numRooms: 0,
  numAvail: 0
});

// 删除确认
const showDeleteConfirm = ref(false);
const hotelToDelete = ref(null);

// 获取所有酒店数据
const fetchHotels = async () => {
  // 模拟数据（开发环境或后端不可用时使用）
  const mockData = [
    { location: '上海', price: 800, numRooms: 150, numAvail: 150 },
    { location: '北京', price: 600, numRooms: 100, numAvail: 98 },
    { location: '广州', price: 450, numRooms: 80, numAvail: 80 },
    { location: '成都', price: 500, numRooms: 120, numAvail: 120 },
    { location: '深圳', price: 700, numRooms: 90, numAvail: 90 }
  ];

  try {
    const response = await axios.get('/hotels');
    if (response.data && response.data.code === 1 && response.data.data) {
      hotels.value = response.data.data;
      filteredHotels.value = [...hotels.value];
    } else {
      console.warn('使用模拟数据：后端返回错误格式');
      hotels.value = mockData;
      filteredHotels.value = [...hotels.value];
    }
  } catch (error) {
    console.warn('使用模拟数据：后端连接失败', error);
    hotels.value = mockData;
    filteredHotels.value = [...hotels.value];
  }
};

// 搜索过滤酒店
const filterHotels = () => {
  if (!searchQuery.value) {
    filteredHotels.value = [...hotels.value];
    return;
  }
  
  const query = searchQuery.value.toLowerCase();
  filteredHotels.value = hotels.value.filter(hotel => 
    hotel.location.toLowerCase().includes(query)
  );
};

// 打开添加表单
const openAddForm = () => {
  isEditing.value = false;
  hotelForm.value = {
    location: '',
    price: 0,
    numRooms: 0,
    numAvail: 0
  };
  showAddForm.value = true;
};

// 打开编辑表单
const openEditForm = (hotel) => {
  isEditing.value = true;
  hotelForm.value = { ...hotel };
  showAddForm.value = true;
};

// 关闭表单
const closeForm = () => {
  showAddForm.value = false;
};

// 保存酒店
const saveHotel = async () => {
  try {
    if (isEditing.value) {
      // 编辑现有酒店
      const response = await axios.put('/hotels', hotelForm.value);
      if (response.data && response.data.code === 1) {
        const index = hotels.value.findIndex(h => h.location === hotelForm.value.location);
        if (index !== -1) {
          hotels.value[index] = { ...hotelForm.value };
        }
      } else {
        console.error('更新酒店失败:', response.data.msg);
      }
    } else {
      // 添加新酒店
      const response = await axios.post('/hotels', hotelForm.value);
      if (response.data && response.data.code === 1) {
        fetchHotels(); // 重新获取所有酒店数据
      } else {
        console.error('添加酒店失败:', response.data.msg);
      }
    }
    
    // 更新过滤后的列表
    filterHotels();
    closeForm();
  } catch (error) {
    console.error('保存酒店失败:', error);
    
    // 模拟添加/编辑成功（开发环境）
    if (isEditing.value) {
      const index = hotels.value.findIndex(h => h.location === hotelForm.value.location);
      if (index !== -1) {
        hotels.value[index] = { ...hotelForm.value };
      }
    } else {
      hotels.value.push({ ...hotelForm.value });
    }
    
    filterHotels();
    closeForm();
  }
};

// 确认删除
const confirmDelete = (hotel) => {
  hotelToDelete.value = hotel;
  showDeleteConfirm.value = true;
};

// 删除酒店
const deleteHotel = async () => {
  if (!hotelToDelete.value) return;
  
  try {
    const response = await axios.delete(`/hotels/${hotelToDelete.value.location}`);
    if (response.data && response.data.code === 1) {
      hotels.value = hotels.value.filter(h => h.location !== hotelToDelete.value.location);
      filterHotels();
    } else {
      console.error('删除酒店失败:', response.data.msg);
    }
  } catch (error) {
    console.error('删除酒店失败:', error);
    
    // 模拟删除成功（开发环境）
    hotels.value = hotels.value.filter(h => h.location !== hotelToDelete.value.location);
    filterHotels();
  }
  
  showDeleteConfirm.value = false;
  hotelToDelete.value = null;
};

// 页面加载时获取数据
onMounted(() => {
  fetchHotels();
});
</script>

<style scoped>
.hotel-view {
  padding: 20px;
  /* 与 Bus 页面一致的宽度设置 */
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-content h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.subtitle {
  margin: 5px 0 0;
  color: #666;
  font-size: 14px;
}

.add-btn {
  display: flex;
  align-items: center;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.add-btn:hover {
  background-color: #45a049;
}

.btn-icon {
  margin-right: 8px;
  font-size: 16px;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  /* 使 card 与 Bus 一致，撑满可用宽度 */
  width: 100%;
  max-width: 100%;
  margin-bottom: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem; /* 调整为与 Bus 相同的内边距 */
  border-bottom: 1px solid #eee;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.search-box {
  position: relative;
  width: 250px;
}

.search-box input {
  width: 100%;
  padding: 8px 12px 8px 36px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.table-container {
  overflow-x: auto;
  width: 100%;
  max-width: 100%;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 650px; /* 与巴士页面保持一致，窄屏时支持水平滚动 */
}

.data-table th {
  background-color: #f9f9f9;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 1px solid #eee;
}

.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #eee;
  color: #444;
}

.hotel-cell {
  display: flex;
  align-items: center;
}

.hotel-icon {
  margin-right: 8px;
  font-size: 16px;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-available {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-unavailable {
  background-color: #ffebee;
  color: #c62828;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.edit-btn, .delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.edit-btn:hover {
  background-color: #e3f2fd;
}

.delete-btn:hover {
  background-color: #ffebee;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

.empty-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
}

.empty-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

/* 模态框样式 */
.modal {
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

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.confirm-dialog {
  width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  border-top: 1px solid #eee;
  gap: 12px;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #333;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}

.save-btn {
  background-color: #2196f3;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}

.delete-confirm-btn {
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
}
</style>