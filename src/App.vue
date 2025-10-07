<script setup>
import { ref } from 'vue';

const isSidebarCollapsed = ref(false);

function toggleSidebar() {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
}
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar" :class="{ 'collapsed': isSidebarCollapsed }">
      <div class="logo-container">
        <div class="logo">
          <span>Travel</span>
          <span class="highlight">Order</span>
        </div>
        <button class="toggle-btn" @click="toggleSidebar">
          <span class="toggle-icon">{{ isSidebarCollapsed ? '→' : '←' }}</span>
        </button>
      </div>
      <nav class="nav-menu">
        <router-link to="/bus" class="nav-item">
          <span class="nav-icon">🚌</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">巴士服务</span>
        </router-link>
        <router-link to="/flights" class="nav-item">
          <span class="nav-icon">✈️</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">航班管理</span>
        </router-link>
        <router-link to="/hotel" class="nav-item">
          <span class="nav-icon">🏨</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">酒店服务</span>
        </router-link>
        <router-link to="/customers" class="nav-item">
          <span class="nav-icon">👥</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">客户管理</span>
        </router-link>
        <router-link to="/customerres" class="nav-item">
          <span class="nav-icon">🗺️</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">客户行程</span>
        </router-link>
        <router-link to="/reservations" class="nav-item">
          <span class="nav-icon">🎫</span>
          <span class="nav-text" v-show="!isSidebarCollapsed">预订服务</span>
        </router-link>
      </nav>
    </aside>

    <main class="content">
      <header class="main-header">
        <div class="header-title">
          <h1>旅行订单管理系统</h1>
        </div>
        <div class="user-actions">
          <button class="action-btn">
            <span>👤</span>
          </button>
        </div>
      </header>

      <section class="view-area">
        <router-view />
      </section>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

:root {
  --primary-color: #4361ee;
  --primary-light: #4895ef;
  --secondary-color: #3f37c9;
  --accent-color: #f72585;
  --text-color: #333;
  --text-light: #666;
  --bg-color: #f8f9fa;
  --sidebar-bg: #ffffff;
  --card-bg: #ffffff;
  --border-color: #e0e0e0;
  --shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  --transition: all 0.3s ease;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Poppins', sans-serif;
  background-color: var(--bg-color);
  color: var(--text-color);
}
</style>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-color);
}

.sidebar {
  width: 240px;
  background: var(--sidebar-bg);
  box-shadow: var(--shadow);
  transition: var(--transition);
  z-index: 10;
  display: flex;
  flex-direction: column;
}

.sidebar.collapsed {
  width: 70px;
}

.logo-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1rem;
  border-bottom: 1px solid var(--border-color);
}

.logo {
  font-size: 1.2rem;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
}

.highlight {
  color: var(--primary-color);
}

.toggle-btn {
  background: none;
  border: none;
  color: var(--text-light);
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
}

.toggle-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.nav-menu {
  padding-top: 1rem;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.8rem 1.5rem;
  margin: 0.5rem;
  border-radius: 8px;
  text-decoration: none;
  color: var(--text-color);
  transition: var(--transition);
}

.nav-icon {
  font-size: 1.2rem;
  margin-right: 1rem;
}

.nav-text {
  font-weight: 500;
}

.nav-item:hover {
  background-color: rgba(67, 97, 238, 0.1);
  color: var(--primary-color);
}

.nav-item.router-link-active {
  background-color: var(--primary-color);
  color: white;
}

.content {
  flex: 1;
  padding: 0;
  transition: var(--transition);
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: var(--card-bg);
  box-shadow: var(--shadow);
  width: 100%;
}

.header-title h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-actions {
  display: flex;
  align-items: center;
}

.action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: var(--transition);
}

.action-btn:hover {
  background-color: var(--primary-light);
  color: white;
  border-color: var(--primary-light);
}

.view-area {
  padding: 2rem;
  width: 100%;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    height: 100%;
    transform: translateX(-100%);
  }
  
  .sidebar.active {
    transform: translateX(0);
  }
  
  .main-header {
    padding: 1rem;
  }
  
  .view-area {
    padding: 1rem;
  }
}
</style>
