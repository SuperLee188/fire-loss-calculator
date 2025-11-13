<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import StandardReference from '../components/StandardReference.vue'

const router = useRouter()

// 分类数据
const categories = {
  building: {
    name: '建筑类',
    subcategories: {
      structure: {
        name: '建筑构件',
        items: ['梁', '柱', '楼板', '墙体', '屋顶'],
        totalYears: 50
      },
      facility: {
        name: '建筑设施',
        items: ['供水系统', '消防系统', '电气系统', '通风系统'],
        totalYears: 30
      },
      decoration: {
        name: '房屋装修',
        items: ['墙面', '地面', '天花板', '门窗'],
        totalYears: 10
      }
    }
  },
  equipment: {
    name: '设备类',
    subcategories: {
      production: {
        name: '生产线',
        items: ['生产线主体', '辅助设备', '控制系统'],
        totalYears: 15
      },
      machinery: {
        name: '机械设备',
        items: ['通用机械', '专用设备', '检测设备'],
        totalYears: 10
      },
      electronic: {
        name: '电子设备',
        items: ['计算机', '通信设备', '网络设备'],
        totalYears: 5
      }
    }
  },
  household: {
    name: '家庭物品类',
    subcategories: {
      appliance: {
        name: '家电家具',
        items: ['电视机', '冰箱', '空调', '家具'],
        totalYears: 8
      },
      clothing: {
        name: '衣物杂品',
        items: ['服装', '床上用品', '日用品'],
        totalYears: 5
      }
    }
  },
  other: {
    name: '其他类别',
    subcategories: {
      vehicle: {
        name: '车辆类',
        items: ['汽车', '摩托车', '电动车'],
        totalYears: 15
      },
      product: {
        name: '产品类',
        items: ['成品', '半成品', '原材料'],
        totalYears: 3
      },
      cultural: {
        name: '保护类',
        items: ['文物', '艺术品', '动植物'],
        totalYears: 100
      }
    }
  }
}

// 表单数据
const formData = ref({
  category: '', // 大类
  subcategory: '', // 中类
  selectedItems: [], // 选择的小类
  calculationMethod: 'replacement', // 计算方法：replacement-重置价值法, repair-修复价值法, market-市场法, cost-成本残值法, cultural-文物建筑重建价值法
  propertyDetails: {
    quantity: 1, // 数量
    purchaseDate: '', // 购置日期
    replacementValue: '', // 重置价值（元）
    burnRate: 50, // 烧损率（%）
    repairCost: '', // 修复费用（元）
    marketValue: '', // 市场价值（元）
    residualValue: '', // 残值（元）
    cost: '', // 成本（元）
    culturalLevel: 'county' // 文物保护级别
  }
})

// 已添加的损失项列表
const lossItems = ref([])

// 当前选中的大类信息
const currentCategory = computed(() => {
  return categories[formData.value.category] || { subcategories: {} }
})

// 当前选中的中类信息
const currentSubcategory = computed(() => {
  if (!formData.value.category || !formData.value.subcategory) return null
  return categories[formData.value.category].subcategories[formData.value.subcategory]
})

// 计算成新率
const depreciationRate = computed(() => {
  if (!formData.value.propertyDetails.purchaseDate || !currentSubcategory.value) return 0
  
  const purchaseDate = new Date(formData.value.propertyDetails.purchaseDate)
  const currentDate = new Date()
  const yearsUsed = (currentDate - purchaseDate) / (1000 * 60 * 60 * 24 * 365)
  const totalYears = currentSubcategory.value.totalYears
  
  let adjustmentFactor = 1.0
  if (yearsUsed < 0.5) {
    adjustmentFactor = 0.9
  } else if (yearsUsed < 3) {
    adjustmentFactor = 0.9
  }
  
  const rate = adjustmentFactor * (totalYears - yearsUsed) / totalYears * 100
  return Math.max(10, Math.min(100, Math.round(rate))) // 限制在10%-100%
})

// 计算单项损失
const currentLoss = computed(() => {
  if (!formData.value.calculationMethod || !formData.value.propertyDetails.quantity) {
    return 0
  }
  
  const quantity = formData.value.propertyDetails.quantity
  let lossPerItem = 0
  
  switch (formData.value.calculationMethod) {
    case 'replacement': // 重置价值法
      if (formData.value.propertyDetails.replacementValue && depreciationRate.value > 0) {
        const value = parseFloat(formData.value.propertyDetails.replacementValue)
        const burnRate = formData.value.propertyDetails.burnRate / 100
        lossPerItem = value * (depreciationRate.value / 100) * burnRate
      }
      break
    case 'repair': // 修复价值法
      if (formData.value.propertyDetails.repairCost) {
        lossPerItem = parseFloat(formData.value.propertyDetails.repairCost)
      }
      break
    case 'market': // 市场法
      if (formData.value.propertyDetails.marketValue && formData.value.propertyDetails.residualValue) {
        lossPerItem = parseFloat(formData.value.propertyDetails.marketValue) - parseFloat(formData.value.propertyDetails.residualValue)
      }
      break
    case 'cost': // 成本残值法
      if (formData.value.propertyDetails.cost && formData.value.propertyDetails.residualValue) {
        lossPerItem = parseFloat(formData.value.propertyDetails.cost) - parseFloat(formData.value.propertyDetails.residualValue)
      }
      break
    case 'cultural': // 文物建筑重建价值法
      if (formData.value.propertyDetails.replacementValue) {
        const value = parseFloat(formData.value.propertyDetails.replacementValue)
        const burnRate = formData.value.propertyDetails.burnRate / 100
        let protectionFactor = 1.0
        
        // 文物保护级别系数
        switch (formData.value.propertyDetails.culturalLevel) {
          case 'national':
            protectionFactor = 3.0
            break
          case 'provincial':
            protectionFactor = 2.0
            break
          case 'county':
            protectionFactor = 1.5
            break
        }
        
        const adjustmentFactor = 1.0 // 调整系数
        lossPerItem = value * (protectionFactor + adjustmentFactor) * burnRate
      }
      break
  }
  
  return Math.round(lossPerItem * quantity)
})

// 计算总损失
const totalLoss = computed(() => {
  return lossItems.value.reduce((sum, item) => sum + item.loss, 0)
})

// 表单验证错误
const errors = ref({})

// 监听大类变化，重置中类和小类
watch(() => formData.value.category, (newCategory) => {
  formData.value.subcategory = ''
  formData.value.selectedItems = []
})

// 监听中类变化，重置小类
watch(() => formData.value.subcategory, (newSubcategory) => {
  formData.value.selectedItems = []
})

// 验证当前表单
const validateForm = () => {
  errors.value = {}
  
  if (!formData.value.category) {
    errors.value.category = '请选择损失大类'
    return false
  }
  
  if (!formData.value.subcategory) {
    errors.value.subcategory = '请选择损失中类'
    return false
  }
  
  if (formData.value.selectedItems.length === 0) {
    errors.value.selectedItems = '请至少选择一项'
    return false
  }
  
  // 根据计算方法验证相应字段
  const details = formData.value.propertyDetails
  switch (formData.value.calculationMethod) {
    case 'replacement':
      if (!details.replacementValue || parseFloat(details.replacementValue) <= 0) {
        errors.value.replacementValue = '请输入有效的重置价值'
      }
      if (!details.purchaseDate) {
        errors.value.purchaseDate = '请选择购置日期'
      }
      break
    case 'repair':
      if (!details.repairCost || parseFloat(details.repairCost) <= 0) {
        errors.value.repairCost = '请输入有效的修复费用'
      }
      break
    case 'market':
      if (!details.marketValue || parseFloat(details.marketValue) <= 0) {
        errors.value.marketValue = '请输入有效的市场价值'
      }
      if (!details.residualValue || parseFloat(details.residualValue) < 0) {
        errors.value.residualValue = '请输入有效的残值'
      }
      break
    case 'cost':
      if (!details.cost || parseFloat(details.cost) <= 0) {
        errors.value.cost = '请输入有效的成本'
      }
      if (!details.residualValue || parseFloat(details.residualValue) < 0) {
        errors.value.residualValue = '请输入有效的残值'
      }
      break
  }
  
  return Object.keys(errors.value).length === 0
}

// 添加损失项
const addLossItem = () => {
  if (validateForm()) {
    const item = {
      id: Date.now(),
      category: categories[formData.value.category].name,
      subcategory: currentSubcategory.value.name,
      items: formData.value.selectedItems.join('、'),
      method: getMethodName(formData.value.calculationMethod),
      quantity: formData.value.propertyDetails.quantity,
      burnRate: formData.value.propertyDetails.burnRate,
      depreciationRate: depreciationRate.value,
      loss: currentLoss.value,
      details: { ...formData.value.propertyDetails }
    }
    
    lossItems.value.push(item)
    
    // 重置表单，保留大类和中类选择
    formData.value.selectedItems = []
    formData.value.propertyDetails = {
      quantity: 1,
      purchaseDate: '',
      replacementValue: '',
      burnRate: 50,
      repairCost: '',
      marketValue: '',
      residualValue: '',
      cost: '',
      culturalLevel: 'county'
    }
    errors.value = {}
  }
}

// 删除损失项
const removeLossItem = (id) => {
  lossItems.value = lossItems.value.filter(item => item.id !== id)
}

// 获取计算方法名称
const getMethodName = (method) => {
  const methodMap = {
    replacement: '重置价值法',
    repair: '修复价值法',
    market: '市场法',
    cost: '成本-残值法',
    cultural: '文物建筑重建价值法'
  }
  return methodMap[method] || method
}

// 继续到结果页面
const handleNext = () => {
  if (lossItems.value.length === 0) {
    alert('请至少添加一项损失后再继续')
    return
  }
  
  // 存储计算结果
  sessionStorage.setItem('fireCalculationResult', JSON.stringify({
    method: 'general',
    items: lossItems.value,
    total: totalLoss.value
  }))
  
  router.push('/result-verification')
}

// 返回首页
const handleBack = () => {
  router.push('/')
}

// 打开成新率计算器
const showDepreciationCalculator = ref(false)
</script>

<template>
  <div class="general-calculation-container">
    <!-- 进度指示器 -->
    <div class="progress-indicator">
      <div class="progress-step active">
        <div class="progress-step-number">1</div>
        <div class="progress-step-label">选择方法</div>
      </div>
      <div class="progress-step active">
        <div class="progress-step-number">2</div>
        <div class="progress-step-label">一般统计</div>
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
      <h2>一般统计</h2>
      <p class="page-description">请选择损失类别并填写详细参数</p>
    </div>
    
    <!-- 损失录入表单 -->
    <div class="calculation-form card">
      <h3>损失项录入</h3>
      
      <!-- 分类选择 -->
      <div class="category-section">
        <!-- 大类选择 -->
        <div class="form-group">
          <label for="category">
            损失大类
            <span class="info-tooltip" title="选择财产损失的主要类别"></span>
          </label>
          <select 
            id="category" 
            v-model="formData.category"
            :class="{ 'error': errors.category }"
          >
            <option value="">请选择损失大类</option>
            <option v-for="(cat, key) in categories" :key="key" :value="key">
              {{ cat.name }}
            </option>
          </select>
          <div v-if="errors.category" class="error-message">{{ errors.category }}</div>
        </div>
        
        <!-- 中类选择 -->
        <div class="form-group" v-if="formData.category">
          <label for="subcategory">
            损失中类
            <span class="info-tooltip" title="选择财产损失的具体类别"></span>
          </label>
          <div class="subcategory-tabs">
            <button 
              v-for="(subcat, key) in currentCategory.subcategories" 
              :key="key"
              type="button"
              class="subcategory-tab"
              :class="{ active: formData.subcategory === key }"
              @click="formData.subcategory = key"
            >
              {{ subcat.name }}
            </button>
          </div>
          <div v-if="errors.subcategory" class="error-message">{{ errors.subcategory }}</div>
        </div>
        
        <!-- 小类选择 -->
        <div class="form-group" v-if="formData.subcategory">
          <label>
            损失小类
            <span class="info-tooltip" title="选择具体的损失项目"></span>
          </label>
          <div class="items-selection">
            <label 
              v-for="item in currentSubcategory.items" 
              :key="item"
              class="item-checkbox"
            >
              <input 
                type="checkbox" 
                :value="item"
                v-model="formData.selectedItems"
              >
              <span>{{ item }}</span>
            </label>
          </div>
          <div v-if="errors.selectedItems" class="error-message">{{ errors.selectedItems }}</div>
        </div>
      </div>
      
      <!-- 计算方法选择 -->
      <div class="form-group" v-if="formData.subcategory">
        <div class="method-selector-header">
          <label for="calculationMethod">
            计算方法
            <span class="info-tooltip" title="选择适合的损失计算方法"></span>
          </label>
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6'"
            title="一般统计方法"
            description="支持多种计算方法，适用于各类火灾损失统计"
            mode="tooltip"
          />
        </div>
        <select 
          id="calculationMethod" 
          v-model="formData.calculationMethod"
        >
          <option value="replacement">重置价值法</option>
          <option value="repair">修复价值法</option>
          <option value="market">市场法</option>
          <option value="cost">成本-残值法</option>
          <option value="cultural" v-if="formData.category === 'other' && formData.subcategory === 'cultural'">
            文物建筑重建价值法
          </option>
        </select>
      </div>
      
      <!-- 参数表单 -->
      <div class="parameters-section" v-if="formData.calculationMethod">
        <h4>参数详情</h4>
        
        <!-- 共同参数 -->
        <div class="form-group">
          <label for="quantity">
            数量
            <span class="info-tooltip" title="损失物品的数量"></span>
          </label>
          <input 
            type="number" 
            id="quantity" 
            v-model="formData.propertyDetails.quantity"
            min="1"
            step="1"
          >
        </div>
        
        <!-- 重置价值法参数 -->
        <template v-if="formData.calculationMethod === 'replacement'">
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6.2.1'"
            title="重置价值法"
            description="根据重置价值、成新率和烧损率计算损失"
            mode="inline"
          />
          <div class="form-group">
            <label for="replacementValue">
              重置价值 (元)
              <span class="info-tooltip" title="重新建造或购置财产的全部费用"></span>
            </label>
            <input 
              type="number" 
              id="replacementValue" 
              v-model="formData.propertyDetails.replacementValue"
              placeholder="请输入重置价值"
              min="0"
              step="0.01"
              :class="{ 'error': errors.replacementValue }"
            >
            <div v-if="errors.replacementValue" class="error-message">{{ errors.replacementValue }}</div>
          </div>
          
          <div class="form-group">
            <label for="purchaseDate">
              购置日期
              <span class="info-tooltip" title="财产的购置或建成日期"></span>
            </label>
            <input 
              type="date" 
              id="purchaseDate" 
              v-model="formData.propertyDetails.purchaseDate"
              :class="{ 'error': errors.purchaseDate }"
            >
            <div v-if="errors.purchaseDate" class="error-message">{{ errors.purchaseDate }}</div>
          </div>
          
          <div class="form-group">
            <label for="burnRate">
              烧损率 (%)
              <span class="info-tooltip" title="财产损毁程度百分比"></span>
            </label>
            <div class="slider-container">
              <input 
                type="range" 
                id="burnRate" 
                v-model.number="formData.propertyDetails.burnRate"
                min="0" 
                max="100" 
                step="5"
              >
              <div class="slider-value">{{ formData.propertyDetails.burnRate }}%</div>
            </div>
          </div>
          
          <!-- 成新率显示 -->
          <div class="form-group" v-if="depreciationRate > 0">
            <label>成新率</label>
            <div class="depreciation-rate">
              <span>{{ depreciationRate }}%</span>
              <small class="depreciation-hint">
                总使用年限: {{ currentSubcategory.totalYears }}年
              </small>
            </div>
          </div>
        </template>
        
        <!-- 修复价值法参数 -->
        <template v-else-if="formData.calculationMethod === 'repair'">
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6.2.2'"
            title="修复价值法"
            description="以修复所需费用作为损失金额"
            mode="inline"
          />
          <div class="form-group">
            <label for="repairCost">
              修复费用 (元)
              <span class="info-tooltip" title="修复财产所需的全部费用"></span>
            </label>
            <input 
              type="number" 
              id="repairCost" 
              v-model="formData.propertyDetails.repairCost"
              placeholder="请输入修复费用"
              min="0"
              step="0.01"
              :class="{ 'error': errors.repairCost }"
            >
            <div v-if="errors.repairCost" class="error-message">{{ errors.repairCost }}</div>
          </div>
        </template>
        
        <!-- 市场法参数 -->
        <template v-else-if="formData.calculationMethod === 'market'">
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6.2.3'"
            title="市场法"
            description="以市场价值减去残值计算损失"
            mode="inline"
          />
          <div class="form-group">
            <label for="marketValue">
              市场价值 (元)
              <span class="info-tooltip" title="财产的市场公允价格"></span>
            </label>
            <input 
              type="number" 
              id="marketValue" 
              v-model="formData.propertyDetails.marketValue"
              placeholder="请输入市场价值"
              min="0"
              step="0.01"
              :class="{ 'error': errors.marketValue }"
            >
            <div v-if="errors.marketValue" class="error-message">{{ errors.marketValue }}</div>
          </div>
          
          <div class="form-group">
            <label for="residualValue">
              残值 (元)
              <span class="info-tooltip" title="财产损毁后的剩余价值"></span>
            </label>
            <input 
              type="number" 
              id="residualValue" 
              v-model="formData.propertyDetails.residualValue"
              placeholder="请输入残值"
              min="0"
              step="0.01"
              :class="{ 'error': errors.residualValue }"
            >
            <div v-if="errors.residualValue" class="error-message">{{ errors.residualValue }}</div>
          </div>
        </template>
        
        <!-- 成本-残值法参数 -->
        <template v-else-if="formData.calculationMethod === 'cost'">
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6.2.4'"
            title="成本-残值法"
            description="以原始成本减去残值计算损失"
            mode="inline"
          />
          <div class="form-group">
            <label for="cost">
              成本 (元)
              <span class="info-tooltip" title="财产的原始成本或实际成本"></span>
            </label>
            <input 
              type="number" 
              id="cost" 
              v-model="formData.propertyDetails.cost"
              placeholder="请输入成本"
              min="0"
              step="0.01"
              :class="{ 'error': errors.cost }"
            >
            <div v-if="errors.cost" class="error-message">{{ errors.cost }}</div>
          </div>
          
          <div class="form-group">
            <label for="residualValue">
              残值 (元)
              <span class="info-tooltip" title="财产损毁后的剩余价值"></span>
            </label>
            <input 
              type="number" 
              id="residualValue" 
              v-model="formData.propertyDetails.residualValue"
              placeholder="请输入残值"
              min="0"
              step="0.01"
              :class="{ 'error': errors.residualValue }"
            >
            <div v-if="errors.residualValue" class="error-message">{{ errors.residualValue }}</div>
          </div>
        </template>
        
        <!-- 文物建筑重建价值法参数 -->
        <template v-else-if="formData.calculationMethod === 'cultural'">
          <StandardReference 
            :standard-id="'xf-t-185-2025'"
            :clause="'6.3'"
            title="文物建筑重建价值法"
            description="针对文物建筑的特殊计算方法，考虑保护级别系数"
            mode="inline"
          />
          <div class="form-group">
            <label for="culturalLevel">
              保护级别
              <span class="info-tooltip" title="文物的保护级别"></span>
            </label>
            <select id="culturalLevel" v-model="formData.propertyDetails.culturalLevel">
              <option value="county">县市级</option>
              <option value="provincial">省级</option>
              <option value="national">全国重点</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="replacementValue">
              重建费用 (元)
              <span class="info-tooltip" title="文物重建所需的全部费用"></span>
            </label>
            <input 
              type="number" 
              id="replacementValue" 
              v-model="formData.propertyDetails.replacementValue"
              placeholder="请输入重建费用"
              min="0"
              step="0.01"
            >
          </div>
          
          <div class="form-group">
            <label for="burnRate">
              烧损率 (%)
              <span class="info-tooltip" title="文物损毁程度百分比"></span>
            </label>
            <div class="slider-container">
              <input 
                type="range" 
                id="burnRate" 
                v-model.number="formData.propertyDetails.burnRate"
                min="0" 
                max="100" 
                step="5"
              >
              <div class="slider-value">{{ formData.propertyDetails.burnRate }}%</div>
            </div>
          </div>
        </template>
        
        <!-- 当前项损失预览 -->
        <div class="current-loss-preview" v-if="currentLoss > 0">
          <div class="loss-amount">单项损失预估: ¥ {{ currentLoss.toLocaleString() }}</div>
        </div>
      </div>
      
      <!-- 添加按钮 -->
      <button 
        type="button" 
        class="add-item-button primary-button"
        @click="addLossItem"
      >
        添加损失项
      </button>
    </div>
    
    <!-- 损失项列表 -->
    <div class="loss-items-list card" v-if="lossItems.length > 0">
      <div class="list-header">
        <h3>已添加的损失项</h3>
        <div class="total-loss">
          总损失: <span class="total-amount">¥ {{ totalLoss.toLocaleString() }}</span>
        </div>
      </div>
      
      <div class="items-table">
        <div class="table-header">
          <div class="table-cell">类别</div>
          <div class="table-cell">项目</div>
          <div class="table-cell">计算方法</div>
          <div class="table-cell">数量</div>
          <div class="table-cell">烧损率</div>
          <div class="table-cell">成新率</div>
          <div class="table-cell">损失金额</div>
          <div class="table-cell">操作</div>
        </div>
        
        <div 
          v-for="item in lossItems" 
          :key="item.id"
          class="table-row"
        >
          <div class="table-cell">{{ item.category }} - {{ item.subcategory }}</div>
          <div class="table-cell">{{ item.items }}</div>
          <div class="table-cell">{{ item.method }}</div>
          <div class="table-cell">{{ item.quantity }}</div>
          <div class="table-cell">{{ item.burnRate }}%</div>
          <div class="table-cell">{{ item.depreciationRate }}%</div>
          <div class="table-cell amount-cell">¥ {{ item.loss.toLocaleString() }}</div>
          <div class="table-cell">
            <button 
              type="button" 
              class="delete-button"
              @click="removeLossItem(item.id)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 按钮组 -->
    <div class="button-group" v-if="lossItems.length > 0">
      <button type="button" class="secondary-button" @click="handleBack">
        返回
      </button>
      <button type="button" class="primary-button" @click="handleNext">
        下一步：结果校验
      </button>
    </div>
    
    <!-- 标准依据提示 -->
    <StandardReference 
      :standard-id="'xf-t-185-2025'"
      :clause="'6'"
      title="一般统计方法"
      description="适用于所有火灾类型，支持详细分类统计各类财产损失"
      mode="inline"
    />
  </div>
</template>

<style scoped>
.general-calculation-container {
  max-width: 1000px;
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

.calculation-form h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.category-section {
  margin-bottom: 2rem;
}

.subcategory-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.subcategory-tab {
  padding: 0.5rem 1rem;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.subcategory-tab:hover {
  background-color: #e0e0e0;
}

.subcategory-tab.active {
  background-color: #2a5298;
  color: white;
  border-color: #2a5298;
}

.items-selection {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.item-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  transition: all 0.2s;
}

.item-checkbox:hover {
  background-color: #f5f5f5;
}

.item-checkbox input[type="checkbox"] {
  cursor: pointer;
}

.item-checkbox input[type="checkbox"]:checked + span {
  font-weight: 500;
  color: #2a5298;
}

.parameters-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.method-selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.parameters-section h4 {
  color: #1e3c72;
  margin-bottom: 1rem;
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

.depreciation-rate {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background-color: #e8f5e9;
  border-radius: 6px;
  color: #2e7d32;
  font-weight: 500;
}

.depreciation-hint {
  color: #666;
  font-weight: normal;
}

.current-loss-preview {
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: #fff3e0;
  border-radius: 6px;
  border-left: 4px solid #ff9800;
}

.loss-amount {
  font-weight: 500;
  color: #e65100;
}

.add-item-button {
  margin-top: 1.5rem;
  width: 100%;
  padding: 0.75rem;
}

.loss-items-list {
  margin-bottom: 2rem;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.list-header h3 {
  color: #1e3c72;
  margin: 0;
}

.total-loss {
  font-weight: 500;
}

.total-amount {
  color: #e53935;
  font-size: 1.2rem;
  font-weight: bold;
}

.items-table {
  overflow-x: auto;
}

.table-header {
  display: grid;
  grid-template-columns: 150px 150px 120px 60px 80px 80px 120px 80px;
  gap: 10px;
  padding: 1rem;
  background-color: #f5f5f5;
  border-radius: 6px 6px 0 0;
  font-weight: 500;
  color: #333;
}

.table-row {
  display: grid;
  grid-template-columns: 150px 150px 120px 60px 80px 80px 120px 80px;
  gap: 10px;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  font-size: 0.9rem;
}

.amount-cell {
  font-weight: 500;
  color: #e53935;
}

.delete-button {
  padding: 0.25rem 0.5rem;
  font-size: 0.8rem;
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.delete-button:hover {
  background-color: #d32f2f;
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
select.error {
  border-color: #e53935 !important;
}

@media (max-width: 768px) {
  .subcategory-tabs {
    flex-direction: column;
  }
  
  .items-selection {
    flex-direction: column;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .list-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>