<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  // 标准章节号，例如："5.1", "6.2.3"
  section: {
    type: String,
    required: true
  },
  // 条款标题
  title: {
    type: String,
    default: ''
  },
  // 条款内容简述
  description: {
    type: String,
    default: ''
  },
  // 显示方式：tooltip, popup, inline
  displayMode: {
    type: String,
    default: 'tooltip',
    validator: (value) => ['tooltip', 'popup', 'inline'].includes(value)
  },
  // 是否默认展开
  defaultOpen: {
    type: Boolean,
    default: false
  },
  // 图标
  icon: {
    type: String,
    default: '📖'
  }
})

// 显示状态
const isOpen = ref(props.defaultOpen)

// 切换显示状态
const toggleOpen = () => {
  isOpen.value = !isOpen.value
}

// 关闭提示
const closeReference = () => {
  isOpen.value = false
}

// 完整的标准引用文本
const fullReference = computed(() => {
  return `XF/T 185-2025 第${props.section}条`
})

// 获取详细解释（这里可以根据章节号返回更具体的解释）
const detailedExplanation = computed(() => {
  const explanations = {
    '5': '简易统计法适用于火灾损失较小、情况简单的场景，基于过火面积和单位面积损失价值进行计算。',
    '5.1': '简易统计法计算公式：L₁=Vc×Ai×Rd×k₁，其中Vc为单位面积损失价值，Ai为过火面积，Rd为折旧率，k₁为影响系数。',
    '6': '一般统计法适用于各类火灾场景，通过分类统计各项损失并汇总得出总损失。',
    '6.1': '建筑类损失统计应包括建筑结构、建筑装修和建筑设备等方面。',
    '6.2': '设备类损失统计应包括生产设备、办公设备、电子设备等。',
    '6.3': '家庭物品类损失统计应包括家具、家用电器、衣物等日常生活用品。',
    '6.4': '其他类别损失统计包括特殊物品、文物、艺术品等。',
    '7': '重置价值法是指按照当前市场价格重新购置同类物品所需的费用。',
    '7.1': '重置价值法计算公式：L=Vr×k，其中Vr为重置价值，k为损失率。',
    '8': '修复价值法适用于可以修复的物品，按照修复所需费用计算损失。',
    '9': '市场法是指通过市场调查获取同类物品的市场价格作为参考。',
    '10': '成本-残值法是指按照物品的原始成本扣除残值计算损失。'
  }
  
  return explanations[props.section] || props.description || 
    `根据《火灾直接经济损失统计方法》(XF/T 185-2025)第${props.section}条的规定。`
})
</script>

<template>
  <!-- 内联显示模式 -->
  <div v-if="displayMode === 'inline'" class="standard-reference-inline">
    <div class="reference-header">
      <span class="reference-icon">{{ icon }}</span>
      <span class="reference-title">{{ fullReference }}</span>
      <span v-if="title" class="reference-subtitle">{{ title }}</span>
    </div>
    <div class="reference-content">
      <p>{{ detailedExplanation }}</p>
    </div>
  </div>
  
  <!-- 悬停提示模式 -->
  <div v-else-if="displayMode === 'tooltip'" class="standard-reference-tooltip">
    <button 
      class="tooltip-trigger" 
      @mouseenter="isOpen = true" 
      @mouseleave="isOpen = false"
      @focus="isOpen = true"
      @blur="isOpen = false"
      aria-label="显示标准依据"
      title="查看标准依据"
    >
      <span class="reference-icon">{{ icon }}</span>
      <span class="reference-label">{{ section }}</span>
    </button>
    
    <div v-if="isOpen" class="tooltip-content">
      <div class="tooltip-header">
        <strong>{{ fullReference }}</strong>
        <span v-if="title">{{ title }}</span>
      </div>
      <div class="tooltip-body">
        <p>{{ detailedExplanation }}</p>
      </div>
    </div>
  </div>
  
  <!-- 弹窗显示模式 -->
  <div v-else-if="displayMode === 'popup'" class="standard-reference-popup">
    <button 
      class="popup-trigger" 
      @click="toggleOpen"
      aria-expanded="isOpen"
      aria-label="查看标准依据详情"
    >
      <span class="reference-icon">{{ icon }}</span>
      <span class="reference-label">{{ section }}</span>
    </button>
    
    <div v-if="isOpen" class="popup-content">
      <div class="popup-header">
        <div>
          <strong>{{ fullReference }}</strong>
          <span v-if="title">{{ title }}</span>
        </div>
        <button class="popup-close" @click="closeReference" aria-label="关闭">×</button>
      </div>
      <div class="popup-body">
        <p>{{ detailedExplanation }}</p>
        <div class="standard-source">
          <small>来源：《火灾直接经济损失统计方法》(XF/T 185-2025)</small>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 内联显示样式 */
.standard-reference-inline {
  background-color: #f8f9fa;
  border-left: 4px solid #2a5298;
  border-radius: 0 6px 6px 0;
  padding: 1rem;
  margin: 1rem 0;
}

.reference-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.reference-icon {
  font-size: 1.2rem;
}

.reference-title {
  font-weight: 600;
  color: #1e3c72;
}

.reference-subtitle {
  color: #555;
  font-size: 0.95rem;
  margin-left: 0.5rem;
}

.reference-content p {
  margin: 0;
  color: #333;
  line-height: 1.6;
  font-size: 0.95rem;
}

/* 悬停提示样式 */
.standard-reference-tooltip {
  position: relative;
  display: inline-block;
}

.tooltip-trigger {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background: none;
  border: 1px solid #2a5298;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  cursor: help;
  color: #2a5298;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.tooltip-trigger:hover,
.tooltip-trigger:focus {
  background-color: #2a5298;
  color: white;
  outline: none;
}

.tooltip-content {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background-color: #1a1a1a;
  color: white;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  line-height: 1.5;
  width: 300px;
  max-width: calc(100vw - 2rem);
  margin-bottom: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 1000;
}

.tooltip-content::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 5px;
  border-style: solid;
  border-color: #1a1a1a transparent transparent transparent;
}

.tooltip-header {
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.tooltip-header span {
  display: block;
  font-size: 0.8rem;
  opacity: 0.9;
  font-weight: normal;
  margin-top: 0.25rem;
}

.tooltip-body p {
  margin: 0;
  opacity: 0.9;
}

/* 弹窗显示样式 */
.standard-reference-popup {
  position: relative;
  display: inline-block;
}

.popup-trigger {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background-color: #2a5298;
  border: none;
  border-radius: 4px;
  padding: 0.35rem 0.6rem;
  cursor: pointer;
  color: white;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.popup-trigger:hover {
  background-color: #1e3c72;
  transform: translateY(-1px);
}

.popup-content {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 500px;
  z-index: 2000;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
  border-radius: 8px 8px 0 0;
}

.popup-header strong {
  color: #1e3c72;
  display: block;
}

.popup-header span {
  color: #555;
  font-size: 0.9rem;
  font-weight: normal;
  display: block;
  margin-top: 0.25rem;
}

.popup-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.popup-close:hover {
  background-color: #eee;
  color: #333;
}

.popup-body {
  padding: 1.5rem;
}

.popup-body p {
  margin: 0 0 1rem 0;
  line-height: 1.6;
  color: #333;
}

.standard-source {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  text-align: right;
  color: #888;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .tooltip-content {
    width: 280px;
    font-size: 0.8rem;
  }
  
  .popup-content {
    width: 95%;
    max-width: none;
  }
  
  .popup-body {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .reference-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .reference-subtitle {
    margin-left: 0;
  }
  
  .tooltip-content {
    width: 250px;
    font-size: 0.75rem;
  }
}
</style>