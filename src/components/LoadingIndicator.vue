<script setup>
import { ref } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: true
  },
  size: {
    type: String,
    default: 'medium', // small, medium, large
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  message: {
    type: String,
    default: '加载中...'
  },
  overlay: {
    type: Boolean,
    default: false
  }
})

// 获取尺寸对应的样式类
const sizeClass = ref(`loading-${props.size}`)
</script>

<template>
  <div 
    v-if="show"
    class="loading-indicator-container"
    :class="{ 'loading-overlay': overlay }"
  >
    <div class="loading-content" :class="sizeClass">
      <div class="loading-spinner"></div>
      <div v-if="message" class="loading-message">{{ message }}</div>
    </div>
  </div>
</template>

<style scoped>
.loading-indicator-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 9999;
  backdrop-filter: blur(2px);
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

/* 加载动画 */
.loading-spinner {
  border: 3px solid rgba(42, 82, 152, 0.1);
  border-radius: 50%;
  border-top: 3px solid #2a5298;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 尺寸样式 */
.loading-small .loading-spinner {
  width: 24px;
  height: 24px;
  border-width: 2px;
}

.loading-small .loading-message {
  font-size: 0.85rem;
}

.loading-medium .loading-spinner {
  width: 40px;
  height: 40px;
  border-width: 3px;
}

.loading-medium .loading-message {
  font-size: 0.95rem;
}

.loading-large .loading-spinner {
  width: 60px;
  height: 60px;
  border-width: 4px;
}

.loading-large .loading-message {
  font-size: 1.1rem;
  font-weight: 500;
}

.loading-message {
  color: #1e3c72;
  text-align: center;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .loading-overlay .loading-content {
    padding: 2rem;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}
</style>