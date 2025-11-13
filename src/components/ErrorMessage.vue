<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'error', // error, warning, info, success
    validator: (value) => ['error', 'warning', 'info', 'success'].includes(value)
  },
  show: {
    type: Boolean,
    default: true
  },
  duration: {
    type: Number,
    default: 0 // 0表示不自动关闭
  },
  closable: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['close'])

// 内部显示状态
const isVisible = ref(props.show)

// 监听外部show属性变化
watch(() => props.show, (newVal) => {
  isVisible.value = newVal
  setupAutoClose()
})

// 自动关闭设置
const setupAutoClose = () => {
  if (props.duration > 0 && isVisible.value) {
    setTimeout(() => {
      closeMessage()
    }, props.duration)
  }
}

// 关闭消息
const closeMessage = () => {
  isVisible.value = false
  emit('close')
}

// 组件挂载时设置自动关闭
if (props.duration > 0 && isVisible.value) {
  setupAutoClose()
}
</script>

<template>
  <div 
    v-if="isVisible && message"
    class="error-message-container"
    :class="`message-${type}`"
  >
    <div class="message-content">
      <span class="message-icon" v-if="type === 'error'">❌</span>
      <span class="message-icon" v-else-if="type === 'warning'">⚠️</span>
      <span class="message-icon" v-else-if="type === 'info'">ℹ️</span>
      <span class="message-icon" v-else-if="type === 'success'">✅</span>
      <span class="message-text">{{ message }}</span>
    </div>
    <button 
      v-if="closable" 
      class="message-close"
      @click="closeMessage"
      aria-label="关闭"
    >
      ×
    </button>
  </div>
</template>

<style scoped>
.error-message-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin: 0.5rem 0 1rem 0;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.message-icon {
  font-size: 1.1rem;
}

.message-text {
  flex: 1;
}

.message-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: inherit;
  opacity: 0.7;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.message-close:hover {
  opacity: 1;
  background-color: rgba(255, 255, 255, 0.2);
}

/* 错误类型样式 */
.message-error {
  background-color: #ffebee;
  color: #c62828;
  border-left: 4px solid #c62828;
}

.message-warning {
  background-color: #fff8e1;
  color: #e65100;
  border-left: 4px solid #e65100;
}

.message-info {
  background-color: #e3f2fd;
  color: #1565c0;
  border-left: 4px solid #1565c0;
}

.message-success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #2e7d32;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .error-message-container {
    font-size: 0.85rem;
    padding: 0.6rem 0.8rem;
  }
  
  .message-close {
    width: 18px;
    height: 18px;
  }
}
</style>