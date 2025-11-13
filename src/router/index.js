import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { title: '方法选择 - 火灾损失计算器' }
    },
    {
      path: '/simple-calculation',
      name: 'simple-calculation',
      component: () => import('../views/SimpleCalculationView.vue'),
      meta: { title: '简易统计 - 火灾损失计算器' }
    },
    {
      path: '/general-calculation',
      name: 'general-calculation',
      component: () => import('../views/GeneralCalculationView.vue'),
      meta: { title: '一般统计 - 火灾损失计算器' }
    },
    {
      path: '/result-verification',
      name: 'result-verification',
      component: () => import('../views/ResultVerificationView.vue'),
      meta: { title: '结果校验 - 火灾损失计算器' }
    },
    {
      path: '/report-generation',
      name: 'report-generation',
      component: () => import('../views/ReportGenerationView.vue'),
      meta: { title: '报告生成 - 火灾损失计算器' }
    }
  ]
})

// 全局前置守卫 - 设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '火灾损失计算器'
  next()
})

export default router