<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// 响应式断点
const breakpoints = {
  mobile: 768,
  tablet: 1024,
  desktop: 1440
}

// 当前屏幕宽度
const screenWidth = ref(window.innerWidth)

// 设备类型
const deviceType = computed(() => {
  if (screenWidth.value < breakpoints.mobile) {
    return 'mobile'
  } else if (screenWidth.value < breakpoints.tablet) {
    return 'tablet'
  } else {
    return 'desktop'
  }
})

// 是否为移动设备
const isMobile = computed(() => deviceType.value === 'mobile')

// 是否为平板设备
const isTablet = computed(() => deviceType.value === 'tablet')

// 是否为桌面设备
const isDesktop = computed(() => deviceType.value === 'desktop')

// 处理窗口大小变化
const handleResize = () => {
  screenWidth.value = window.innerWidth
}

// 生命周期钩子
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

// 导出响应式属性
defineExpose({
  screenWidth,
  deviceType,
  isMobile,
  isTablet,
  isDesktop,
  breakpoints
})
</script>

<template>
  <div class="responsive-layout">
    <slot></slot>
  </div>
</template>

<style scoped>
.responsive-layout {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* 断点样式 */
@media (max-width: 767px) {
  .responsive-layout {
    padding: 0 0.75rem;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .responsive-layout {
    padding: 0 1.5rem;
  }
}

@media (min-width: 1024px) {
  .responsive-layout {
    padding: 0 2rem;
  }
}
</style>