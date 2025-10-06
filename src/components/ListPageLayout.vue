<template>
  <div class="list-view">
    <div class="page-header">
      <div class="header-content">
        <h2><slot name="title"/></h2>
        <p class="subtitle"><slot name="subtitle"/></p>
      </div>
      <div class="header-actions"><slot name="actions"/></div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3><slot name="cardTitle"/></h3>
        <div class="search-box"><slot name="search"/></div>
      </div>

      <div class="table-container">
        <slot name="table"/>
      </div>
    </div>

    <slot name="modals"/>
  </div>
</template>

<script setup>
// 纯展示布局组件，样式在下面定义
</script>

<style scoped>
.list-view {
  width: 100%;
  max-width: 1200px; /* 最大宽度，超出时居中 */
  margin: 0 auto;    /* 居中显示 */
  box-sizing: border-box;
  overflow-x: hidden;
  padding: 1.5rem;   /* 更宽的内边距 */
}

/* 小屏幕时让容器占满可用宽度并减少内边距 */
@media (max-width: 768px) {
  .list-view {
    max-width: 100%;
    padding: 0.75rem;
  }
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

.header-actions { display: flex; align-items: center; }

.add-btn, .add-btn-small {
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

.card-header h3 { font-size: 1.2rem; color: var(--text-color); margin: 0; }

.search-box { position: relative; width: 250px; }
.search-box input { width: 100%; padding: 0.6rem 0.6rem 0.6rem 2rem; border: 1px solid var(--border-color); border-radius: 4px; }
.search-icon { position: absolute; left: 0.5rem; top: 50%; transform: translateY(-50%); color: var(--text-light); }

.table-container { width: 100%; max-width: 100%; overflow-x: auto; }

.data-table { width: 100%; border-collapse: collapse; min-width: 650px; }

.data-table th {
  background-color: rgba(67, 97, 238, 0.05);
  text-align: left;
  padding: 0.8rem 1.5rem;
  font-weight: 600;
  color: var(--text-color);
  font-size: 0.9rem;
}

.data-table td { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-color); color: var(--text-color); }

.data-row:hover { background-color: rgba(67, 97, 238, 0.02); }

.action-buttons { display: flex; gap: 0.5rem; }

.edit-btn, .delete-btn {
  background: none; border: none; cursor: pointer; padding: 4px; border-radius: 4px; transition: var(--transition);
}

.edit-btn:hover { background-color: rgba(67, 97, 238, 0.08); }
.delete-btn:hover { background-color: rgba(255, 71, 87, 0.08); }

/* Modal 公共样式 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:1000 }
.modal-card { background: var(--card-bg); border-radius: 8px; width: 90%; max-width: 500px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
.modal-header { display:flex; justify-content:space-between; align-items:center; padding:1.5rem; border-bottom:1px solid var(--border-color); }
.modal-body { padding: 1.5rem; }
.modal-footer { display:flex; justify-content:flex-end; gap:1rem; padding:1rem 1.5rem; border-top:1px solid var(--border-color); }

</style>
