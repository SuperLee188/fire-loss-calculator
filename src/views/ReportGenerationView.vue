<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 计算结果数据
const calculationResult = ref(null)
const reportDate = ref(new Date().toLocaleDateString('zh-CN'))
const reportNumber = ref(generateReportNumber())
const reporterName = ref('')
const approvalName = ref('')

// 生成报告编号
function generateReportNumber() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `${year}${month}${day}-${random}`
}

// 从sessionStorage获取计算结果
onMounted(() => {
  const savedResult = sessionStorage.getItem('fireCalculationResult')
  if (savedResult) {
    calculationResult.value = JSON.parse(savedResult)
  } else {
    // 如果没有保存的结果，返回首页
    router.push('/')
  }
})

// 格式化金额
const formatAmount = (amount) => {
  // 添加空值检查，当amount为undefined或null时返回0.00
  if (amount === undefined || amount === null) {
    return '0.00'
  }
  return amount.toLocaleString('zh-CN', {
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

// 计算报告的总页数
const totalPages = computed(() => {
  // 简化计算：首页1页 + 明细每页最多10项 + 结论页1页
  const itemsCount = calculationResult.value?.items?.length || 0
  const detailPages = Math.ceil(itemsCount / 10)
  return 1 + detailPages + 1
})

// 生成PDF报告（模拟）
const generatePDF = () => {
  // 验证必要字段
  if (!reporterName.value.trim() || !approvalName.value.trim()) {
    alert('请填写报告人和审批人信息')
    return
  }
  
  // 这里应该集成PDF生成库，目前只是模拟
  alert('报告生成成功！（实际项目中应集成PDF生成库）')
}

// 导出Excel（模拟）
const exportExcel = () => {
  alert('Excel导出成功！（实际项目中应集成Excel导出库）')
}

// 打印报告
const printReport = () => {
  window.print()
}

// 返回首页
const handleBack = () => {
  router.push('/')
}

// 重新计算
const recalculate = () => {
  router.push('/')
}
</script>

<template>
  <div class="report-generation-container" v-if="calculationResult">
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
      <div class="progress-step active">
        <div class="progress-step-number">4</div>
        <div class="progress-step-label">报告生成</div>
      </div>
    </div>
    
    <div class="page-header">
      <h2>报告生成</h2>
      <p class="page-description">生成火灾直接经济损失计算报告</p>
    </div>
    
    <!-- 报告信息表单 -->
    <div class="report-info-form card">
      <h3>报告基本信息</h3>
      
      <div class="form-grid">
        <div class="form-group">
          <label for="reportNumber">
            报告编号
            <span class="info-tooltip" title="火灾损失报告的唯一标识符"></span>
          </label>
          <input 
            type="text" 
            id="reportNumber" 
            v-model="reportNumber"
            readonly
          >
        </div>
        
        <div class="form-group">
          <label for="reportDate">
            报告日期
            <span class="info-tooltip" title="生成报告的日期"></span>
          </label>
          <input 
            type="text" 
            id="reportDate" 
            v-model="reportDate"
            readonly
          >
        </div>
        
        <div class="form-group">
          <label for="reporterName">
            报告人
            <span class="info-tooltip" title="填写报告编制人员姓名"></span>
          </label>
          <input 
            type="text" 
            id="reporterName" 
            v-model="reporterName"
            placeholder="请输入报告人姓名"
          >
        </div>
        
        <div class="form-group">
          <label for="approvalName">
            审批人
            <span class="info-tooltip" title="填写报告审批人员姓名"></span>
          </label>
          <input 
            type="text" 
            id="approvalName" 
            v-model="approvalName"
            placeholder="请输入审批人姓名"
          >
        </div>
      </div>
    </div>
    
    <!-- 报告预览 -->
    <div class="report-preview card">
      <h3>报告预览</h3>
      
      <!-- 打印样式的报告 -->
      <div class="printable-report" id="printableReport">
        <!-- 报告封面 -->
        <div class="report-cover page">
          <div class="cover-header">
            <div class="cover-logo">🔥</div>
            <h1>火灾直接经济损失计算报告</h1>
            <p class="report-subtitle">XF/T 185-2025 标准计算</p>
          </div>
          
          <div class="report-basic-info">
            <div class="info-row">
              <span class="info-label">报告编号：</span>
              <span class="info-value">{{ reportNumber }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">报告日期：</span>
              <span class="info-value">{{ reportDate }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">统计方法：</span>
              <span class="info-value">
                {{ calculationResult.method === 'simple' ? '简易统计法' : '一般统计法' }}
              </span>
            </div>
            <div class="info-row">
              <span class="info-label">损失总金额：</span>
              <span class="info-value total-amount">
                ¥ {{ formatAmount(calculationResult.result || calculationResult.total) }}
              </span>
            </div>
          </div>
          
          <div class="report-seal">
            <div class="seal-placeholder">（报告专用章）</div>
          </div>
        </div>
        
        <!-- 报告正文 -->
        <div class="report-body page">
          <div class="report-section">
            <h2>一、计算结果摘要</h2>
            
            <div class="summary-table">
              <table>
                <thead>
                  <tr>
                    <th>项目</th>
                    <th>内容</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>统计方法</td>
                    <td>{{ calculationResult.method === 'simple' ? '简易统计法' : '一般统计法' }}</td>
                  </tr>
                  <tr>
                    <td>损失总金额</td>
                    <td class="amount-cell">¥ {{ formatAmount(calculationResult.total || calculationResult.result) }}</td>
                  </tr>
                  <tr>
                    <td>损失项目数</td>
                    <td>{{ calculationResult.items ? calculationResult.items.length : 0 }} 项</td>
                  </tr>
                  <tr v-if="calculationResult.method === 'simple'">
                    <td>场所类型</td>
                    <td>{{ calculationResult.placeType }}</td>
                  </tr>
                  <tr v-if="calculationResult.method === 'simple'">
                    <td>过火面积</td>
                    <td>{{ calculationResult.burnedArea }} 平方米</td>
                  </tr>
                  <tr v-if="calculationResult.method === 'simple'">
                    <td>计算公式</td>
                    <td>L₁=Vc×Ai×Rd×k₁</td>
                  </tr>
                  <tr v-if="calculationResult.verification">
                    <td>验证状态</td>
                    <td>{{ calculationResult.verification.status === 'verified' ? '已验证' : '待验证' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div class="report-section">
            <h2>二、分类统计明细</h2>
            
            <!-- 分类统计 -->
            <div v-if="categoryStats.length > 0">
              <div 
                v-for="(stat, index) in categoryStats" 
                :key="index"
                class="category-section"
              >
                <h3>{{ index + 1 }}. {{ stat.name }}</h3>
                <p class="category-summary">
                  共 {{ stat.count }} 件，合计损失：¥ {{ formatAmount(stat.totalLoss) }}
                </p>
                
                <!-- 一般统计明细 -->
                <div class="detail-table" v-if="calculationResult.method === 'general'">
                  <table>
                    <thead>
                      <tr>
                        <th>序号</th>
                        <th>项目名称</th>
                        <th>计算方法</th>
                        <th>数量</th>
                        <th>烧损率</th>
                        <th>成新率</th>
                        <th>损失金额（元）</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr 
                        v-for="(item, itemIndex) in stat.items" 
                        :key="item.id"
                      >
                        <td>{{ itemIndex + 1 }}</td>
                        <td>{{ item.items }}</td>
                        <td>{{ item.method }}</td>
                        <td>{{ item.quantity }}</td>
                        <td>{{ item.burnRate }}%</td>
                        <td>{{ item.depreciationRate }}%</td>
                        <td class="amount-cell">{{ formatAmount(item.loss) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 报告结论 -->
        <div class="report-conclusion page">
          <div class="report-section">
            <h2>三、结论</h2>
            
            <div class="conclusion-content">
              <p>
                根据《火灾直接经济损失统计方法》（XF/T 185-2025）标准，通过
                <strong>{{ calculationResult.method === 'simple' ? '简易统计法' : '一般统计法' }}</strong>
                计算，本次火灾造成的直接经济损失为：
              </p>
              
              <p class="final-amount">
                ¥ {{ formatAmount(calculationResult.result) }}
              </p>
              
              <div class="verification-notes" v-if="calculationResult.verification">
                <h3>验证说明</h3>
                <p>{{ calculationResult.verification.notes }}</p>
              </div>
              
              <div class="signatures">
                <div class="signature-item">
                  <span class="signature-label">报告人：</span>
                  <span class="signature-line">{{ reporterName || '______________' }}</span>
                </div>
                <div class="signature-item">
                  <span class="signature-label">审批人：</span>
                  <span class="signature-line">{{ approvalName || '______________' }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="report-footer">
            <p class="footer-text">标准依据：XF/T 185-2025 《火灾直接经济损失统计方法》</p>
            <p class="footer-page">第 <span class="page-number">3</span> 页，共 <span class="total-pages">{{ totalPages }}</span> 页</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 操作按钮 -->
    <div class="button-group">
      <button type="button" class="secondary-button" @click="handleBack">
        返回首页
      </button>
      <button type="button" class="secondary-button" @click="recalculate">
        重新计算
      </button>
      <button type="button" class="secondary-button" @click="printReport">
        打印报告
      </button>
      <button type="button" class="secondary-button" @click="exportExcel">
        导出Excel
      </button>
      <button type="button" class="primary-button" @click="generatePDF">
        生成PDF报告
      </button>
    </div>
    
    <!-- 标准依据提示 -->
    <div class="standard-info">
      <p><strong>标准依据：</strong> XF/T 185-2025 第8章 报告生成</p>
      <p>报告应包括火灾基本情况、损失计算结果、分类明细和验证结论等内容。</p>
    </div>
  </div>
  
  <!-- 加载状态 -->
  <div v-else class="loading-container">
    <div class="loading-spinner"></div>
    <p>加载计算结果中...</p>
  </div>
</template>

<style scoped>
.report-generation-container {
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

/* 报告信息表单 */
.report-info-form h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

/* 报告预览样式 */
.report-preview h3 {
  color: #1e3c72;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.printable-report {
  border: 1px solid #ddd;
  margin-bottom: 2rem;
}

/* 页面样式（打印用） */
.page {
  background: white;
  padding: 2cm;
  margin-bottom: 2rem;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  page-break-after: always;
  position: relative;
}

.page:last-child {
  page-break-after: avoid;
}

/* 报告封面 */
.report-cover {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 297mm;
  text-align: center;
}

.cover-header {
  margin-top: 4rem;
}

.cover-logo {
  font-size: 4rem;
  margin-bottom: 2rem;
}

.cover-header h1 {
  font-size: 2.5rem;
  color: #1e3c72;
  margin-bottom: 1rem;
}

.report-subtitle {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 3rem;
}

.report-basic-info {
  margin: 2rem auto;
  width: 80%;
  background-color: #f8f9fa;
  padding: 2rem;
  border-radius: 8px;
  text-align: left;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.info-label {
  font-weight: 500;
  color: #333;
}

.info-value {
  color: #666;
}

.info-value.total-amount {
  color: #e53935;
  font-weight: bold;
  font-size: 1.2rem;
}

.report-seal {
  margin-top: 2rem;
  margin-bottom: 1rem;
}

.seal-placeholder {
  font-size: 1.5rem;
  color: #666;
  padding: 2rem;
  border: 1px dashed #666;
  border-radius: 50%;
  width: 140px;
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

/* 报告正文 */
.report-body {
  min-height: 297mm;
}

.report-section {
  margin-bottom: 3rem;
}

.report-section h2 {
  color: #1e3c72;
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #2a5298;
}

.report-section h3 {
  color: #2a5298;
  font-size: 1.2rem;
  margin-bottom: 1rem;
  border-bottom: none;
}

.summary-table table,
.detail-table table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1.5rem;
}

.summary-table th,
.detail-table th,
.summary-table td,
.detail-table td {
  padding: 0.75rem;
  border: 1px solid #ddd;
  text-align: left;
}

.summary-table th,
.detail-table th {
  background-color: #f8f9fa;
  font-weight: 500;
  color: #333;
}

.amount-cell {
  font-weight: 500;
  color: #e53935;
}

.category-summary {
  font-weight: 500;
  margin-bottom: 1rem;
  color: #333;
}

/* 报告结论 */
.report-conclusion {
  min-height: 297mm;
}

.conclusion-content {
  margin-bottom: 4rem;
}

.conclusion-content p {
  line-height: 1.6;
  margin-bottom: 1rem;
  text-align: justify;
}

.final-amount {
  font-size: 1.8rem;
  font-weight: bold;
  color: #e53935;
  text-align: center;
  margin: 2rem 0;
}

.verification-notes {
  background-color: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin: 2rem 0;
  border-left: 4px solid #2196f3;
}

.verification-notes h3 {
  color: #1e3c72;
  margin-bottom: 1rem;
  font-size: 1.2rem;
  border-bottom: none;
}

.verification-notes p {
  margin-bottom: 0;
}

.signatures {
  margin-top: 3rem;
  display: flex;
  justify-content: space-between;
}

.signature-item {
  text-align: center;
}

.signature-label {
  display: block;
  margin-bottom: 1rem;
  font-weight: 500;
}

.signature-line {
  display: block;
  width: 200px;
  border-bottom: 1px solid #333;
  padding-bottom: 0.5rem;
}

/* 报告页脚 */
.report-footer {
  position: absolute;
  bottom: 2cm;
  left: 2cm;
  right: 2cm;
  text-align: center;
  font-size: 0.9rem;
  color: #666;
}

.footer-text {
  margin-bottom: 0.5rem;
}

.footer-page {
  margin: 0;
}

/* 操作按钮 */
.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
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

/* 打印样式 */
@media print {
  body {
    background: white;
  }
  
  .progress-indicator,
  .page-header,
  .report-info-form,
  .button-group,
  .standard-info {
    display: none;
  }
  
  .page {
    box-shadow: none;
    padding: 0;
    margin-bottom: 0;
    page-break-after: always;
  }
  
  .report-preview {
    border: none;
    margin: 0;
    padding: 0;
  }
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .page {
    padding: 1cm;
  }
  
  .signatures {
    flex-direction: column;
    gap: 2rem;
  }
  
  .signature-item {
    text-align: left;
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .report-footer {
    position: relative;
    bottom: auto;
    margin-top: 2rem;
  }
}
</style>