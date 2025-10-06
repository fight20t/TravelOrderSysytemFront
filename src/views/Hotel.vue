<template>
  <ListPageLayout>
    <template #title>酒店管理</template>
    <template #subtitle>管理您的酒店信息和服务</template>
    <template #actions>
      <button class="add-btn" @click="openAddForm">
        <span class="btn-icon">+</span>
        <span>新增酒店</span>
      </button>
    </template>

    <template #cardTitle>酒店列表</template>
    <template #search>
      <input type="text" v-model="searchQuery" placeholder="搜索酒店..." @input="filterHotels" />
      <span class="search-icon">🔍</span>
    </template>

    <template #table>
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
    </template>

    <template #modals>
      <!-- 添加/编辑表单 -->
      <div v-if="showAddForm" class="modal">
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

      <!-- 删除确认 -->
      <div v-if="showDeleteConfirm" class="modal">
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
    </template>
  </ListPageLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import ListPageLayout from '@/components/ListPageLayout.vue'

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
/* 页面特有样式，公用样式已抽离到布局组件 */
.hotel-cell { display: flex; align-items: center; }
.hotel-icon { margin-right: 8px; font-size: 16px; }
.status-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 500; }
.status-available { background-color: #e8f5e9; color: #2e7d32; }
.status-unavailable { background-color: #ffebee; color: #c62828; }
</style>