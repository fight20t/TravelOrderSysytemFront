<template>
  <ListPageLayout>
    <template #title>客户管理</template>
    <template #subtitle>管理您的客户信息</template>
    <template #actions>
      <button class="add-btn" @click="openAdd">
        <span class="btn-icon">+</span>
        <span>新增客户</span>
      </button>
    </template>

    <template #cardTitle>客户列表</template>
    <template #search>
      <input type="text" v-model="searchQuery" placeholder="搜索客户..." />
      <span class="search-icon">🔍</span>
    </template>

    <template #table>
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
    </template>

    <template #modals>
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
    </template>
  </ListPageLayout>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import ListPageLayout from '@/components/ListPageLayout.vue'

export default {
  components: { ListPageLayout },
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
/* 页面特有样式，公用样式已抽离到布局组件 */
.customer-cell{display:flex;align-items:center;gap:0.5rem}
.customer-icon{color:var(--primary-color)}
</style>