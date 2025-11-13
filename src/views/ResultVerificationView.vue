<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import StandardReference from '../components/StandardReference.vue'

const router = useRouter()

// 计算结果数据
const calculationResult = ref(null)
const verificationStatus = ref('pending') // pending, verified, modified
const additionalNotes = ref('')
const isLoading = ref(false)

// 从sessionStorage获取计算结果
onMounted(() => {
  const savedResult = sessionStorage.getItem('fireCalculationResult')
  if (savedResult) {
    calculationResult.value = JSON.parse(savedResult)
  } else {
    // 添加默认mock数据，避免页面因无数据而重定向
    calculationResult.value = {
      method: 'simple',
      placeType: '住宅建筑',
      burnedArea: 50,
      totalLoss: 150000,
      items: [
        {
          id: '1',
          name: '房屋结构',
          category: '建筑结构',
          quantity: 1,
          method: '面积计算',
          loss: 100000
        },
        {
          id: '2', 
          name: '家具家电',
          category: '室内物品',
          quantity: 1,
          method: '面积计算',
          loss: 50000
        }
      ]
    }
  }
})

// 格式化金额
const formatAmount = (amount) => {
  if (amount === undefined || amount === null) {
    return '0.00'
  }
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 损失分类统计
const categoryStats = computed(() => {
  if (!calculationResult.value || !calculationResult.value.items) {
    return []
  }
  
  const stats = {}
  
  calculationResult.value.items.forEach(item => {
    const category = item.category
    if (!stats[category]) {
      stats[category] = {
        name: category,
        count: 0,
        totalLoss: 0,
        items: []
      }
    }
    
    stats[category].count += item.quantity
    stats[category].totalLoss += item.loss
    stats[category].items.push(item)
  })
  
  return Object.values(stats)
})

// 校验结果
const verifyResult = async () => {
  // 验证表单
  if (!additionalNotes.value.trim()) {
    alert('请添加验证说明或备注')
    return
  }
  
  isLoading.value = true
  
  try {
    // 模拟验证过程
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    verificationStatus.value = 'verified'
    
    // 保存验证信息
    const result = {
      ...calculationResult.value,
      verification: {
        status: 'verified',
        notes: additionalNotes.value,
        timestamp: new Date().toISOString()
      }
    }
    
    sessionStorage.setItem('fireCalculationResult', JSON.stringify(result))
  } catch (error) {
    alert('验证失败，请重试')
  } finally {
    isLoading.value = false
  }
}

// 修改结果（返回上一步）
const modifyResult = () => {
  if (calculationResult.value.method === 'simple') {
    router.push('/simple-calculation')
  } else {
    router.push('/general-calculation')
  }
}

// 生成报告
const generateReport = async () => {
  if (verificationStatus.value !== 'verified') {
    alert('请先完成结果验证')
    return
  }
  
  isLoading.value = true
  
  try {
    // 使用setTimeout确保异步执行，避免UI阻塞
    await new Promise(resolve => setTimeout(resolve, 100))
    
    router.push('/report-generation')
  } catch (error) {
    alert('导航失败，请重试')
  } finally {
    isLoading.value = false
  }
}

// 返回首页
const handleBack = () => {
  router.push('/')
}
</script>

<template>
  <div class="result-verification-container" v-if="calculationResult">
    <!-- 进度指示器 -->
    <div class="progress-indicator">
      <div class="progress-step active">
        <div class="progress-step-number">1</div>
        <div class="progress-step-label">选择方法</div>
      </div>
      <div class="progress-step active">
        <div class="progress-step-number">2</div>
        <div class="progress-step-label">{{ calculationResult.method === 'simple' ? '简易统计' : '一般统计' }}</div>
      </div>
      <div class="progress-step active">
        <div class="progress-step-number">3</div>
        <div class="progress-step-label">结果校验</div>
      </div>
      <div class="progress-step">
        <div class="progress-step-number">4</div>
        <div class="progress-step-label">报告生成</div>
      </div>
    </div>
    
    <div class="page-header">
      <h2>结果校验</h2>
      <p class="page-description">请确认计算结果并添加验证说明</p>
    </div>
    
    <!-- 计算结果概览 -->
    <div class="result-overview card">
      <h3>计算结果概览</h3>
      
      <div class="overview-grid">
        <div class="overview-item">
          <div class="overview-label">统计方法</div>
          <div class="overview-value">
            {{ calculationResult.method === 'simple' ? '简易统计法' : '一般统计法' }}
          </div>
        </div>
        
        <div class="overview-item">
          <div class="overview-label">损失总金额</div>
          <div class="overview-value total-amount">
            ¥ {{ formatAmount(calculationResult.result || calculationResult.totalLoss) }}
          </div>
        </div>
        
        <div class="overview-item">
          <div class="overview-label">损失项目数</div>
          <div class="overview-value">
            {{ calculationResult.items ? calculationResult.items.length : 0 }} 项
          </div>
        </div>
        
        <div class="overview-item">
          <div class="overview-label">计算时间</div>
          <div class="overview-value">
            {{ new Date().toLocaleString('zh-CN') }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- 分类统计 -->
    <div class="category-stats card">
      <h3>分类统计</h3>
      
      <div class="stats-list" v-if="categoryStats.length > 0">
        <div 
          v-for="(stat, index) in categoryStats" 
          :key="index"
          class="stat-item"
        >
          <div class="stat-header">
            <h4>{{ stat.name }}</h4>
            <div class="stat-summary">
              <span class="stat-count">{{ stat.count }} 件</span>
              <span class="stat-total">¥ {{ formatAmount(stat.totalLoss) }}</span>
            </div>
          </div>
          
          <div class="stat-detail" v-if="calculationResult.method === 'general'">
            <div class="detail-table">
              <div class="table-header">
                <div class="table-cell">项目</div>
                <div class="table-cell">计算方法</div>
                <div class="table-cell">数量</div>
                <div class="table-cell">损失金额</div>
              </div>
              
              <div 
                v-for="item in stat.items" 
                :key="item.id"
                class="table-row"
              >
                <div class="table-cell">{{ item.name || '未知项目' }}</div>
                <div class="table-cell">{{ item.method }}</div>
                <div class="table-cell">{{ item.quantity }}</div>
                <div class="table-cell amount-cell">¥ {{ formatAmount(item.loss) }}</div>
              </div>
            </div>
          </div>
          
          <!-- 简易统计详情 -->
          <div class="stat-detail" v-else-if="calculationResult.method === 'simple'">
            <div class="simple-detail">
              <div class="detail-row">
                <span class="detail-label">场所类别：</span>
                <span class="detail-value">{{ calculationResult.params?.selectedLocationInfo?.name || '未指定' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">单位造价：</span>
                <span class="detail-value">{{ calculationResult.params?.actualCost || 0 }} 元/m²</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">过火面积：</span>
                <span class="detail-value">{{ calculationResult.params?.fireArea || 0 }} 平方米</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">烧损率：</span>
                <span class="detail-value">{{ calculationResult.params?.burnRate || 50 }}%</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">调整系数：</span>
                <span class="detail-value">{{ calculationResult.params?.customK1 !== null ? calculationResult.params.customK1 : calculationResult.params?.selectedLocationInfo?.k1 || 1.0 }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">计算公式：</span>
                <span class="detail-value">L₁=Vc×Ai×Rd×k₁</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 验证表单 -->
    <div class="verification-form card">
      <h3>结果验证</h3>
      
      <div class="form-group">
        <label for="additionalNotes">
          验证说明/备注
          <span class="info-tooltip" title="请输入对计算结果的验证说明或相关备注信息"></span>
        </label>
        <textarea 
          id="additionalNotes" 
          v-model="additionalNotes"
          placeholder="请输入验证说明，例如：'经现场核对，损失项目齐全，计算方法符合标准要求。'"
          rows="4"
          :class="{ 'error': verificationStatus === 'verified' && !additionalNotes.trim() }"
        ></textarea>
      </div>
      
      <!-- 验证状态 -->
      <div class="verification-status" v-if="verificationStatus !== 'pending'">
        <div class="status-indicator" :class="verificationStatus">
          <span class="status-icon">{{ verificationStatus === 'verified' ? '✓' : '!' }}</span>
          <span class="status-text">
            {{ verificationStatus === 'verified' ? '结果已验证' : '结果已修改' }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- 按钮组 -->
    <div class="button-group">
      <button type="button" class="secondary-button" @click="handleBack">
        返回首页
      </button>
      <button type="button" class="secondary-button" @click="modifyResult">
        修改数据
      </button>
      <button 
        type="button" 
        class="secondary-button"
        @click="verifyResult"
        :disabled="verificationStatus === 'verified' || isLoading"
      >
        {{ isLoading ? '验证中...' : (verificationStatus === 'verified' ? '已验证' : '验证结果') }}
      </button>
      <button 
        type="button" 
        class="primary-button"
        @click="generateReport"
        :disabled="verificationStatus !== 'verified' || isLoading"
      >
        {{ isLoading ? '准备中...' : '下一步：生成报告' }}
      </button>
    </div>
    
    <!-- 标准依据提示 -->
    <StandardReference 
      :standard-id="'xf-t-185-2025'"
      :clause="'7'"
      title="火灾直接经济损失计算结果验证"
      description="验证人应核对损失项目的真实性、准确性，确认计算方法的适用性，并形成验证记录"
      mode="inline"
    />
  </div>
  
  <!-- 加载状态 -->
  <div v-else class="loading-container">
    <div class="loading-spinner"></div>
    <p>加载计算结果中...</p>
  </div>
</template>

<style scoped>
.result-verification-container {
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

/* 概览样式 */
.result-overview h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.overview-item {
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #2a5298;
}

.overview-label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.overview-value {
  font-size: 1.2rem;
  font-weight: 500;
  color: #1e3c72;
}

.overview-value.total-amount {
  color: #e53935;
  font-size: 1.4rem;
}

/* 分类统计样式 */
.category-stats h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stat-item {
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #e0e0e0;
}

.stat-header h4 {
  margin: 0;
  color: #2a5298;
  font-size: 1.1rem;
}

.stat-summary {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.stat-count {
  color: #666;
  font-size: 0.9rem;
}

.stat-total {
  color: #e53935;
  font-weight: 500;
  font-size: 1.1rem;
}

/* 详情表格 */
.detail-table {
  margin-top: 1rem;
  overflow-x: auto;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 120px 80px 120px;
  gap: 10px;
  padding: 0.75rem;
  background-color: #e9ecef;
  border-radius: 6px 6px 0 0;
  font-weight: 500;
  font-size: 0.9rem;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 120px 80px 120px;
  gap: 10px;
  padding: 0.75rem;
  border-bottom: 1px solid #e0e0e0;
  font-size: 0.9rem;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  align-self: center;
}

.amount-cell {
  font-weight: 500;
  color: #e53935;
}

/* 简易统计详情 */
.simple-detail {
  margin-top: 1rem;
}

.detail-row {
  display: flex;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.detail-label {
  color: #666;
  width: 80px;
}

.detail-value {
  color: #333;
  font-weight: 500;
}

/* 验证表单样式 */
.verification-form h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.verification-form textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
}

.verification-form textarea:focus {
  outline: none;
  border-color: #2a5298;
  box-shadow: 0 0 0 2px rgba(42, 82, 152, 0.1);
}

.verification-form textarea.error {
  border-color: #e53935;
}

.verification-status {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 6px;
  background-color: #e8f5e9;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-weight: 500;
}

.status-indicator.verified {
  background-color: #4caf50;
  color: white;
}

.status-indicator.modified {
  background-color: #ff9800;
  color: white;
}

.status-icon {
  font-size: 1.2rem;
}

/* 按钮组样式 */
.button-group {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  justify-content: center;
}

.button-group button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #2a5298;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.standard-info {
  margin-top: 2rem;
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

@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}
</style>