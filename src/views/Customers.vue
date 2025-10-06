<template>
  <div class="customers-view">
    <div class="page-header">
      <div class="header-content">
        <h2>客户管理</h2>
        <p class="subtitle">管理您的客户信息</p>
      </div>
      <button class="add-btn" @click="openAdd">
        <span class="btn-icon">+</span>
        <span>新增客户</span>
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>客户列表</h3>
        <div class="search-box">
          <input type="text" v-model="searchQuery" placeholder="搜索客户..." />
          <span class="search-icon">🔍</span>
        </div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>客户名称</th>
              <th>客户ID</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(customer, idx) in filteredCustomers" :key="customer.custName || idx" class="data-row">
              <td>
                <div class="customer-cell">
                  <span class="customer-icon">👤</span>
                  <span>{{ customer.custName }}</span>
                </div>
              </td>
              <td>{{ customer.custId }}</td>
              <td>
                <div class="action-buttons">
                  <button class="edit-btn" @click="openEdit(idx)" title="编辑">
                    <span>✏️</span>
                  </button>
                  <button class="delete-btn" @click="remove(customer.custName)" title="删除">
                    <span>🗑️</span>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="customers.length === 0">
              <td colspan="3" class="empty-state">
                <div class="empty-content">
                  <span class="empty-icon">👥</span>
                  <p>暂无客户数据</p>
                  <button class="add-btn-small" @click="openAdd">添加客户</button>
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
          <h3>{{ editIndex === -1 ? '新增客户' : '修改客户信息' }}</h3>
          <button class="close-btn" @click="closeForm">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="custName">客户名称</label>
            <input id="custName" v-model="form.custName" placeholder="请输入客户名称" :disabled="editIndex !== -1" />
          </div>
          
          <div class="form-group">
            <label for="custId">客户ID</label>
            <input id="custId" v-model="form.custId" placeholder="请输入客户ID" />
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeForm">取消</button>
          <button class="save-btn" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

export default {
  setup() {
    const customers = ref([]);
    const searchQuery = ref('');
    const showForm = ref(false);
    const editIndex = ref(-1);
    const form = ref({
      custName: '',
      custId: ''
    });

    // 过滤客户列表
    const filteredCustomers = computed(() => {
      if (!searchQuery.value) return customers.value;
      const query = searchQuery.value.toLowerCase();
      return customers.value.filter(customer => 
        customer.custName.toLowerCase().includes(query) || 
        customer.custId.toLowerCase().includes(query)
      );
    });

    // 获取所有客户
    const fetchCustomers = async () => {
      try {
        // 使用正确的API路径
        const response = await axios.get('http://localhost:8080/customers');
        if (response.data.code === 1) { // 注意这里的成功码是1
          customers.value = response.data.data || [];
        } else {
          console.error('获取客户列表失败:', response.data.msg);
        }
      } catch (error) {
        console.error('获取客户列表错误:', error);
      }
    };

    // 打开添加表单
    const openAdd = () => {
      editIndex.value = -1;
      form.value = {
        custName: '',
        custId: ''
      };
      showForm.value = true;
    };

    // 打开编辑表单
    const openEdit = (idx) => {
      editIndex.value = idx;
      const customer = customers.value[idx];
      form.value = { ...customer };
      showForm.value = true;
    };

    // 关闭表单
    const closeForm = () => {
      showForm.value = false;
    };

    // 保存客户信息
    const save = async () => {
      try {
        // 表单验证
        if (!form.value.custName) {
          alert('请输入客户名称');
          return;
        }
        
        if (!form.value.custId) {
          alert('请输入客户ID');
          return;
        }

        let response;
        if (editIndex.value === -1) {
          // 添加新客户
          response = await axios.post('http://localhost:8080/customers', form.value);
          if (response.data.code === 1) {
            customers.value.push(form.value);
            alert('添加成功');
          } else {
            alert(`添加失败: ${response.data.msg}`);
          }
        } else {
          // 更新客户
          response = await axios.put('http://localhost:8080/customers', form.value);
          if (response.data.code === 1) {
            customers.value[editIndex.value] = { ...form.value };
            alert('更新成功');
          } else {
            alert(`更新失败: ${response.data.msg}`);
          }
        }
        closeForm();
      } catch (error) {
        console.error('保存客户信息错误:', error);
        alert('操作失败，请稍后重试');
      }
    };

    // 删除客户
    const remove = async (custName) => {
      if (!confirm(`确定要删除客户 "${custName}" 吗？`)) return;
      
      try {
        const response = await axios.delete(`http://localhost:8080/customers/${custName}`);
        if (response.data.code === 1) {
          customers.value = customers.value.filter(c => c.custName !== custName);
          alert('删除成功');
        } else {
          alert(`删除失败: ${response.data.msg}`);
        }
      } catch (error) {
        console.error('删除客户错误:', error);
        alert('删除失败，请稍后重试');
      }
    };

    onMounted(() => {
      fetchCustomers();
    });

    return {
      customers,
      searchQuery,
      filteredCustomers,
      showForm,
      editIndex,
      form,
      openAdd,
      openEdit,
      closeForm,
      save,
      remove
    };
  }
}
</script>

<style scoped>
.customers-view {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  padding: 1rem;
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

.search-box {
  position: relative;
  width: 250px;
}

.search-box input {
  width: 100%;
  padding: 0.5rem 0.5rem 0.5rem 2rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 0.9rem;
}

.search-icon {
  position: absolute;
  left: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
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

.status-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-active {
  background-color: rgba(46, 213, 115, 0.15);
  color: #2ed573;
}

.status-inactive {
  background-color: rgba(255, 71, 87, 0.15);
  color: #ff4757;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.edit-btn, .delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.3rem;
  border-radius: 4px;
  transition: var(--transition);
}

.edit-btn:hover {
  background-color: rgba(67, 97, 238, 0.1);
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

.add-btn-small {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition);
}

.add-btn-small:hover {
  background-color: var(--primary-light);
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

.modal-card {
  background: var(--card-bg);
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  animation: slideIn 0.3s ease;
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

.form-group {
  margin-bottom: 1.2rem;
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

.input-with-icon {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 0.7rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
}

.input-with-icon input {
  padding-left: 2rem;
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