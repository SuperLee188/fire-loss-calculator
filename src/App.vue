<script setup>
import { RouterView } from 'vue-router'
// 导入响应式布局组件
import ResponsiveLayout from './components/ResponsiveLayout.vue'
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <ResponsiveLayout>
        <div class="header-content">
          <h1 class="app-title">火灾损失计算器</h1>
          <p class="app-subtitle">依据 XF/T 185-2025 标准</p>
        </div>
      </ResponsiveLayout>
    </header>
    
    <main class="app-main">
      <ResponsiveLayout>
        <RouterView />
      </ResponsiveLayout>
    </main>
    
    <footer class="app-footer">
      <ResponsiveLayout>
        <div class="footer-content">
          <p>© 2024 火灾损失计算系统 - 技术支持</p>
        </div>
      </ResponsiveLayout>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.app-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  text-align: center;
}

.app-title {
  font-size: 2.2rem;
  margin: 0;
  font-weight: 700;
}

.app-subtitle {
  font-size: 1rem;
  margin: 0.5rem 0 0;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  padding: 2rem 0;
}

.app-footer {
  background-color: #f1f1f1;
  padding: 1rem 0;
  border-top: 1px solid #e0e0e0;
}

.footer-content {
  text-align: center;
  font-size: 0.9rem;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-header {
    padding: 1rem 0;
  }
  
  .app-title {
    font-size: 1.6rem;
  }
  
  .app-subtitle {
    font-size: 0.85rem;
  }
  
  .app-main {
    padding: 1.5rem 0;
  }
}

/* 移动端优化 */
@media (max-width: 480px) {
  .app-title {
    font-size: 1.4rem;
  }
  
  .app-main {
    padding: 1rem 0;
  }
}
</style>