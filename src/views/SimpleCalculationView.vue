<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import StandardReference from '../components/StandardReference.vue'

const router = useRouter()

// 表单数据
const formData = ref({
  locationCategory: '', // 场所类别（居住类、室外类等）
  locationType: '', // 具体场所类型（如砖混结构单多层建筑）
  customCost: '', // 自定义单位造价（元/m²）
  fireArea: '', // 过火面积（m²）
  burnRate: 50 // 烧损率（默认50%）
})

// 场所类别和类型数据，根据XF/T 185-2025标准表1
const locationCategories = {
  residential: {
    name: '居住类',
    types: [
      { value: 'brick_concrete', name: '砖混结构单、多层建筑', cost: 5000, k1: 1.0 },
      { value: 'reinforced_concrete', name: '钢筋混凝土结构单、多层建筑', cost: 6000, k1: 1.5 },
      { value: 'high_rise', name: '高层建筑', cost: 8000, k1: 1.8 },
      { value: 'brick_wood', name: '砖木结构', cost: 4000, k1: 0.8 },
      { value: 'wood_temporary', name: '木结构、简易搭建', cost: 2000, k1: 0.5 }
    ]
  },
  outdoor: {
    name: '室外类',
    types: [
      { value: 'electrical_shed', name: '室外箱输电线路、农业大棚', cost: 1500, k1: 0.75, isRange: true, min: 0.5, max: 1.0 },
      { value: 'outdoor_debris', name: '室外杂物类', cost: 500, k1: 0.05, isRange: true, min: 0.01, max: 0.1 }
    ]
  }
}

// 自定义调整系数（对于范围值）
const customK1 = ref(null)

// 从sessionStorage恢复表单数据
onMounted(() => {
  const savedResult = sessionStorage.getItem('fireCalculationResult')
  if (savedResult) {
    try {
      const resultData = JSON.parse(savedResult)
      // 仅当是简易统计法且包含参数信息时恢复表单数据
      if (resultData.method === 'simple' && resultData.params) {
        // 恢复表单基本数据
        if (resultData.params.locationCategory) {
          formData.value.locationCategory = resultData.params.locationCategory
        }
        if (resultData.params.locationType) {
          formData.value.locationType = resultData.params.locationType
        }
        if (resultData.params.customCost) {
          formData.value.customCost = resultData.params.customCost
        }
        if (resultData.params.fireArea) {
          formData.value.fireArea = resultData.params.fireArea
        }
        if (resultData.params.burnRate) {
          formData.value.burnRate = resultData.params.burnRate
        }
        // 恢复自定义调整系数
        if (resultData.params.customK1 !== null && resultData.params.customK1 !== undefined) {
          customK1.value = resultData.params.customK1
        }
      }
    } catch (error) {
      console.error('恢复表单数据时出错:', error)
    }
  }
})

// 当前选中的场所类型信息
const selectedLocationType = computed(() => {
  if (!formData.value.locationCategory || !formData.value.locationType) {
    return null
  }
  return locationCategories[formData.value.locationCategory].types.find(
    type => type.value === formData.value.locationType
  )
})

// 当前使用的调整系数
const currentK1 = computed(() => {
  if (!selectedLocationType.value) return 1.0
  
  // 如果是范围值且用户自定义了值，则使用用户自定义的值
  if (selectedLocationType.value.isRange && customK1.value !== null) {
    return customK1.value
  }
  
  return selectedLocationType.value.k1
})

// 当前使用的单位造价（优先使用用户输入的，否则使用默认值）
const currentCost = computed(() => {
  if (!selectedLocationType.value) return 0
  
  // 如果用户输入了自定义造价，则使用用户输入的值
  if (formData.value.customCost) {
    const customValue = parseFloat(formData.value.customCost)
    if (!isNaN(customValue) && customValue > 0) {
      return customValue
    }
  }
  
  // 否则使用默认值
  return selectedLocationType.value.cost
})

// 计算结果
const calculatedResult = computed(() => {
  if (!selectedLocationType.value || !formData.value.fireArea) {
    return 0
  }
  
  const area = parseFloat(formData.value.fireArea)
  const burnRate = formData.value.burnRate / 100
  
  // 应用公式1: L1 = Vc × Ai × Rd × k1
  const result = currentCost.value * area * burnRate * currentK1.value
  return Math.round(result) // 四舍五入
})

// 烧损率描述
const burnRateDescription = computed(() => {
  const rate = formData.value.burnRate
  if (rate <= 5) return '轻微烧损 (≤5%)'
  if (rate <= 20) return '轻度烧损 (5%-20%)'
  if (rate <= 50) return '中度烧损 (20%-50%)'
  return '重度烧损 (>50%)'
})

// 表单验证错误
const errors = ref({})
const isLoading = ref(false)

// 验证表单
const validateForm = () => {
  errors.value = {}
  
  if (!formData.value.locationCategory) {
    errors.value.locationCategory = '请选择场所类别'
  }
  
  if (!formData.value.locationType) {
    errors.value.locationType = '请选择具体场所类型'
  }
  
  // 验证自定义单位造价（如果用户输入了）
  if (formData.value.customCost) {
    const costValue = parseFloat(formData.value.customCost)
    if (isNaN(costValue) || costValue <= 0) {
      errors.value.customCost = '请输入有效的单位造价'
    }
  }
  
  if (!formData.value.fireArea) {
    errors.value.fireArea = '请输入过火面积'
  } else if (isNaN(formData.value.fireArea) || parseFloat(formData.value.fireArea) <= 0) {
    errors.value.fireArea = '请输入有效的过火面积'
  }
  
  // 验证自定义k1值（如果需要）
  if (selectedLocationType.value?.isRange && customK1.value === null) {
    errors.value.customK1 = '请输入调整系数'
  } else if (selectedLocationType.value?.isRange && customK1.value !== null) {
    const k1Value = parseFloat(customK1.value)
    if (isNaN(k1Value) || k1Value < selectedLocationType.value.min || k1Value > selectedLocationType.value.max) {
      errors.value.customK1 = `调整系数必须在${selectedLocationType.value.min}到${selectedLocationType.value.max}之间`
    }
  }
  
  return Object.keys(errors.value).length === 0
}

// 处理计算
const handleCalculate = async () => {
  if (validateForm()) {
    isLoading.value = true
    
    try {
      // 使用setTimeout确保异步执行，避免UI阻塞
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // 存储计算结果到sessionStorage以便后续页面使用
      sessionStorage.setItem('fireCalculationResult', JSON.stringify({
        method: 'simple',
        params: { 
          ...formData.value,
          customK1: customK1.value,
          selectedLocationInfo: selectedLocationType.value,
          actualCost: currentCost.value
        },
        result: calculatedResult.value
      }))
      
      // 跳转到结果校验页面
      router.push('/result-verification')
    } catch (error) {
      console.error('计算过程中出现错误:', error)
      // 可以在这里添加用户友好的错误提示
    } finally {
      // 确保加载状态总是会被重置
      isLoading.value = false
    }
  }
}

// 返回首页
const handleBack = () => {
  router.push('/')
}
</script>

<template>
  <div class="simple-calculation-container">
    <!-- 进度指示器 -->
    <div class="progress-indicator">
      <div class="progress-step active">
        <div class="progress-step-number">1</div>
        <div class="progress-step-label">选择方法</div>
      </div>
      <div class="progress-step active">
        <div class="progress-step-number">2</div>
        <div class="progress-step-label">简易统计</div>
      </div>
      <div class="progress-step">
        <div class="progress-step-number">3</div>
        <div class="progress-step-label">结果校验</div>
      </div>
      <div class="progress-step">
        <div class="progress-step-number">4</div>
        <div class="progress-step-label">报告生成</div>
      </div>
    </div>
    
    <div class="page-header">
      <h2>简易统计</h2>
      <p class="page-description">请填写以下信息进行快速损失估算</p>
    </div>
    
    <div class="calculation-form card">
      <form @submit.prevent="handleCalculate" novalidate>
        <!-- 场所类别选择 -->
        <div class="form-group">
          <label for="locationCategory">
            场所类别
            <span class="info-tooltip" title="选择火灾发生的场所类别"></span>
          </label>
          <select 
            id="locationCategory" 
            v-model="formData.locationCategory"
            :class="{ 'error': errors.locationCategory }"
            @change="formData.locationType = ''; formData.customCost = ''; customK1 = null; errors.locationType = ''; errors.customCost = ''; errors.customK1 = ''"
          >
            <option value="">请选择场所类别</option>
            <option v-for="(category, key) in locationCategories" :key="key" :value="key">
              {{ category.name }}
            </option>
          </select>
          <div v-if="errors.locationCategory" class="error-message">{{ errors.locationCategory }}</div>
        </div>
        
        <!-- 具体场所类型选择 -->
        <div class="form-group" v-if="formData.locationCategory">
          <label for="locationType">
            具体场所类型
            <span class="info-tooltip" title="选择火灾发生的具体场所类型"></span>
          </label>
          <select 
            id="locationType" 
            v-model="formData.locationType"
            :class="{ 'error': errors.locationType }"
            @change="customK1 = null; errors.customK1 = ''"
          >
            <option value="">请选择具体场所类型</option>
            <option 
              v-for="type in locationCategories[formData.locationCategory].types" 
              :key="type.value" 
              :value="type.value"
            >
              {{ type.name }}
            </option>
          </select>
          <div v-if="errors.locationType" class="error-message">{{ errors.locationType }}</div>
          
          <!-- 调整系数输入（范围值时显示） -->
          <div v-if="selectedLocationType?.isRange" class="form-group">
            <label for="customK1">
              调整系数 k₁
              <span class="info-tooltip" title="根据现场情况输入适当的调整系数"></span>
            </label>
            <input 
              type="number" 
              id="customK1" 
              v-model="customK1"
              placeholder="请输入调整系数"
              step="0.01"
              :min="selectedLocationType.min"
              :max="selectedLocationType.max"
              :class="{ 'error': errors.customK1 }"
            >
            <div v-if="errors.customK1" class="error-message">{{ errors.customK1 }}</div>
            <div class="form-info">
              <small>建议取值范围：{{ selectedLocationType.min }} - {{ selectedLocationType.max }}</small>
            </div>
          </div>
          
          <!-- 自定义单位造价输入 -->
          <div v-if="selectedLocationType" class="form-group">
            <label for="customCost">
              单位造价 (元/m²)
              <span class="info-tooltip" title="可通过建设工程造价信息网等官方网站查询最新造价信息"></span>
            </label>
            <input 
              type="number" 
              id="customCost" 
              v-model="formData.customCost"
              placeholder="请输入单位造价（元/m²）"
              min="0"
              :class="{ 'error': errors.customCost }"
            >
            <div v-if="errors.customCost" class="error-message">{{ errors.customCost }}</div>
            <div class="form-info reference-info">
              <small><strong>参考信息：</strong>建议通过建设工程造价信息网、当地住建部门发布的造价指数或第三方专业造价咨询机构获取最新准确的造价数据。输入时请确保单位为"元/平方米"。</small>
            </div>
          </div>
          
          <!-- 场所信息显示 -->
          <div v-if="selectedLocationType" class="form-info">
            <small>
              当前使用单位造价：{{ currentCost }} 元/m² 
              <span v-if="formData.customCost">(自定义)</span>
              <span v-else>(默认值)</span>
              | 调整系数：{{ currentK1 }}
              <span v-if="selectedLocationType.isRange && customK1 !== null">(自定义)</span>
            </small>
          </div>
        </div>
        
        <!-- 过火面积输入 -->
        <div class="form-group">
          <label for="fireArea">
            过火面积 (m²)
            <span class="info-tooltip" title="火灾实际过火的面积，单位为平方米"></span>
          </label>
          <input 
            type="number" 
            id="fireArea" 
            v-model="formData.fireArea"
            placeholder="请输入过火面积"
            step="0.1"
            min="0"
            :class="{ 'error': errors.fireArea }"
          >
          <div v-if="errors.fireArea" class="error-message">{{ errors.fireArea }}</div>
        </div>
        
        <!-- 烧损率滑块 -->
        <div class="form-group">
          <label for="burnRate">
            烧损率 (%)
            <span class="info-tooltip" title="财产损毁程度百分比"></span>
          </label>
          <div class="slider-container">
            <input 
              type="range" 
              id="burnRate" 
              v-model.number="formData.burnRate"
              min="0" 
              max="100" 
              step="5"
            >
            <div class="slider-value">{{ formData.burnRate }}%</div>
          </div>
          <div class="burn-rate-description">{{ burnRateDescription }}</div>
          <div class="burn-rate-guide">
            <small>
              轻微: 0-5% | 轻度: 5-20% | 中度: 20-50% | 重度: >50%
            </small>
          </div>
        </div>
        
        <!-- 计算公式展示 -->
        <div class="formula-display">
          <div class="formula-header">
            <h4>计算公式</h4>
            <StandardReference 
              :standard-id="'xf-t-185-2025'"
              :clause="'5.2'"
              title="计算公式 L₁ = Vc × Ai × Rd × k₁"
              description="简易统计法基本计算公式"
              mode="tooltip"
            />
          </div>
          <div class="formula">
            L₁ = Vc × Ai × Rd × k₁
          </div>
          <div class="formula-explanation">
            <p><strong>说明：</strong></p>
            <ul>
              <li>Vc: 单位平方米工程造价 (元/m²)，建议通过建设工程造价信息网、当地住建部门发布的造价指数或第三方专业造价咨询机构获取最新准确数据</li>
              <li>Ai: 过火面积 (m²)</li>
              <li>Rd: 烧损率 (%)</li>
              <li>k₁: 场所调整系数（根据XF/T 185-2025表1取值）</li>
            </ul>
          </div>
        </div>
        
        <!-- 计算结果预览 -->
        <div class="result-preview" v-if="calculatedResult > 0">
          <h4>预估损失</h4>
          <div class="result-amount">¥ {{ calculatedResult.toLocaleString() }}</div>
        </div>
        
        <!-- 按钮组 -->
        <div class="button-group">
          <button type="button" class="secondary-button" @click="handleBack">
            返回
          </button>
          <button type="submit" class="primary-button" :disabled="isLoading" :class="{ loading: isLoading }">
            下一步：结果校验
          </button>
        </div>
      </form>
    </div>
    
    <!-- 标准依据提示 -->
        <StandardReference 
          :standard-id="'xf-t-185-2025'"
          :clause="'5'"
          title="简易统计方法"
          description="适用于火灾现场简单、损失轻微的场景，采用整体估算法快速计算损失"
          mode="inline"
        />
  </div>
</template>

<style scoped>
.simple-calculation-container {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h2 {
  color: #1e3c72;
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
}

.page-description {
  color: #666;
  font-size: 1rem;
}

.calculation-form {
  margin-bottom: 2rem;
}

.slider-container {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.slider-container input[type="range"] {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  -webkit-appearance: none;
}

.slider-container input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #2a5298;
  cursor: pointer;
}

.slider-value {
  font-weight: bold;
  color: #2a5298;
  min-width: 40px;
  text-align: center;
}

.burn-rate-description {
  font-weight: 500;
  color: #1e3c72;
  margin-bottom: 0.25rem;
}

.burn-rate-guide {
  color: #666;
}

.form-info {
  margin-top: 0.5rem;
  padding: 0.5rem;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.reference-info {
  border-left: 3px solid #2a5298;
  background-color: #f0f4ff;
  font-size: 0.85rem;
  color: #1e3c72;
}

.formula-display {
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: #f0f4ff;
  border-radius: 8px;
  border-left: 4px solid #2a5298;
}

.formula-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.formula-header h4 {
  color: #1e3c72;
  margin: 0;
}

.formula {
  font-size: 1.2rem;
  font-weight: bold;
  text-align: center;
  margin-bottom: 1rem;
  padding: 1rem;
  background-color: white;
  border-radius: 6px;
}

.formula-explanation ul {
  margin-left: 1.5rem;
  color: #555;
}

.formula-explanation li {
  margin-bottom: 0.5rem;
}

.result-preview {
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: #e8f5e9;
  border-radius: 8px;
  border-left: 4px solid #4caf50;
  text-align: center;
}

.result-preview h4 {
  color: #2e7d32;
  margin-bottom: 1rem;
}

.result-amount {
  font-size: 2rem;
  font-weight: bold;
  color: #2e7d32;
}

.standard-info {
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #ff9800;
  color: #666;
}

.standard-info p {
  margin-bottom: 0.5rem;
}

.standard-info p:last-child {
  margin-bottom: 0;
}

input.error,
select.error,
textarea.error {
  border-color: #e53935 !important;
}

@media (max-width: 768px) {
  .result-amount {
    font-size: 1.5rem;
  }
  
  .formula {
    font-size: 1rem;
  }
}
</style>