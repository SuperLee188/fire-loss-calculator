<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ErrorMessage from '../components/ErrorMessage.vue'

const router = useRouter()

// 选择的统计方法
const selectedMethod = ref('')
const errorMessage = ref('')
const showError = ref(false)
const isLoading = ref(false)

// 方法说明文本
const methodDescriptions = {
  simple: '适用于火灾现场简单、损失轻微的场景',
  general: '适用于所有火灾类型，支持详细分类统计'
}

// 处理方法选择
const handleMethodSelect = (method) => {
  selectedMethod.value = method
}

// 处理下一步
const handleNext = async () => {
  if (!selectedMethod.value) {
    errorMessage.value = '请选择统计方法'
    showError.value = true
    setTimeout(() => {
      showError.value = false
    }, 3000)
    return
  }
  
  isLoading.value = true
  
  try {
    // 使用setTimeout确保异步执行，避免UI阻塞
    await new Promise(resolve => setTimeout(resolve, 100))
    
    if (selectedMethod.value === 'simple') {
      router.push('/simple-calculation')
    } else if (selectedMethod.value === 'general') {
      router.push('/general-calculation')
    }
  } catch (error) {
    errorMessage.value = '导航失败，请重试'
    showError.value = true
    setTimeout(() => {
      showError.value = false
    }, 3000)
  } finally {
    // 确保加载状态总是会被重置
    isLoading.value = false
  }
}
</script>

<template>
  <div class="home-container">
    <ErrorMessage 
      :message="errorMessage"
      :show="showError"
      type="error"
      duration="3000"
      @close="showError = false"
    />
    
    <div class="page-header">
      <h2>选择统计方法</h2>
      <p class="page-description">请根据火灾现场情况选择适当的统计方法</p>
    </div>
    
    <div class="method-cards">
      <!-- 简易统计卡片 -->
      <div 
        class="method-card card" 
        :class="{ selected: selectedMethod === 'simple' }"
        @click="handleMethodSelect('simple')"
        tabindex="0"
        @keypress.enter="handleMethodSelect('simple')"
        role="button"
        aria-pressed="selectedMethod === 'simple'"
      >
        <div class="method-header">
          <div class="method-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>
          <h3>简易统计</h3>
        </div>
        <div class="method-content">
          <p>{{ methodDescriptions.simple }}</p>
          <ul class="method-features">
            <li>• 快速估算火灾损失</li>
            <li>• 适用于居住建筑和室外场所</li>
            <li>• 仅需输入过火面积等基础信息</li>
          </ul>
          <div class="standard-reference">
            <small>依据：XF/T 185-2025 第5章</small>
          </div>
        </div>
      </div>
      
      <!-- 一般统计卡片 -->
      <div 
        class="method-card card" 
        :class="{ selected: selectedMethod === 'general' }"
        @click="handleMethodSelect('general')"
        tabindex="0"
        @keypress.enter="handleMethodSelect('general')"
        role="button"
        aria-pressed="selectedMethod === 'general'"
      >
        <div class="method-header">
          <div class="method-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="3" y1="9" x2="21" y2="9"></line>
              <line x1="9" y1="21" x2="9" y2="9"></line>
            </svg>
          </div>
          <h3>一般统计</h3>
        </div>
        <div class="method-content">
          <p>{{ methodDescriptions.general }}</p>
          <ul class="method-features">
            <li>• 详细分类统计各类财产损失</li>
            <li>• 支持建筑类、设备类、家庭物品等多类别</li>
            <li>• 提供多种计算方法（重置价值法、修复价值法等）</li>
          </ul>
          <div class="standard-reference">
            <small>依据：XF/T 185-2025 第6章</small>
          </div>
        </div>
      </div>
    </div>
    
    <div class="button-container">
      <button 
        class="primary-button" 
        :disabled="!selectedMethod || isLoading" 
        @click="handleNext"
        :aria-disabled="!selectedMethod || isLoading"
        :class="{ loading: isLoading }"
      >
        下一步
      </button>
    </div>
    
    <!-- 标准依据提示 -->
    <div class="standard-info-footer">
      <p>本计算器严格按照《火灾直接经济损失统计方法》(XF/T 185-2025)标准设计</p>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2.5rem;
  animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page-header h2 {
  color: #1e3c72;
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
  font-weight: 700;
}

.page-description {
  color: #666;
  font-size: 1rem;
  line-height: 1.6;
}

.method-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;
}

.method-card {
  cursor: pointer;
  border: 2px solid transparent;
  border-radius: 12px;
  background: white;
  padding: 1.5rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.method-card:first-child {
  animation-delay: 0.1s;
}

.method-card:last-child {
  animation-delay: 0.2s;
}

.method-card:hover {
  border-color: #2a5298;
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.method-card:focus {
  outline: 2px solid #2a5298;
  outline-offset: 2px;
}

.method-card.selected {
  border-color: #2a5298;
  background-color: #f0f4ff;
  box-shadow: 0 8px 24px rgba(42, 82, 152, 0.3);
  transform: translateY(-5px);
}

.method-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.method-icon {
  color: #2a5298;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.method-card:hover .method-icon {
  transform: scale(1.1);
}

.method-card.selected .method-icon {
  color: #1e3c72;
}

.method-header h3 {
  font-size: 1.25rem;
  color: #1e3c72;
  margin: 0;
  font-weight: 600;
}

.method-content {
  color: #333;
}

.method-content p {
  margin-bottom: 1rem;
  font-size: 0.95rem;
  line-height: 1.5;
}

.method-features {
  list-style: none;
  padding: 0;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  color: #555;
}

.method-features li {
  margin-bottom: 0.5rem;
  line-height: 1.4;
  transition: color 0.2s ease;
}

.method-card.selected .method-features li {
  color: #333;
}

.standard-reference {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  color: #888;
  font-size: 0.8rem;
}

.button-container {
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
  animation: fadeIn 1s ease-out;
}

.primary-button {
  padding: 0.75rem 2.5rem;
  font-size: 1rem;
  font-weight: 500;
  background-color: #2a5298;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(42, 82, 152, 0.3);
  position: relative;
  overflow: hidden;
}

.primary-button::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.primary-button:hover:not(:disabled)::before {
  width: 300px;
  height: 300px;
}

.primary-button:hover:not(:disabled) {
  background-color: #1e3c72;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(42, 82, 152, 0.4);
}

.primary-button:active:not(:disabled) {
  transform: translateY(0);
}

.primary-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
  box-shadow: none;
}

.standard-info-footer {
  text-align: center;
  color: #666;
  font-size: 0.9rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #2a5298;
  animation: fadeIn 1.2s ease-out;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .method-cards {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .page-header h2 {
    font-size: 1.6rem;
  }
  
  .method-header h3 {
    font-size: 1.2rem;
  }
  
  .method-card {
    padding: 1.25rem;
  }
  
  .primary-button {
    width: 100%;
    max-width: 280px;
  }
}

/* 移动端优化 */
@media (max-width: 480px) {
  .home-container {
    padding: 0.75rem;
  }
  
  .page-header {
    margin-bottom: 2rem;
  }
  
  .page-header h2 {
    font-size: 1.5rem;
  }
  
  .page-description {
    font-size: 0.95rem;
  }
  
  .method-card {
    padding: 1.1rem;
  }
  
  .method-header h3 {
    font-size: 1.15rem;
  }
  
  .method-content p {
    font-size: 0.9rem;
  }
  
  .method-features li {
    font-size: 0.8rem;
  }
  
  .standard-info-footer {
    font-size: 0.85rem;
    padding: 0.8rem;
  }
}
</style>