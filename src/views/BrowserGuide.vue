<template>
  <div class="browser-guide-mask">
    <div class="bg-glow glow-1"></div>
    
    <!-- 顶部右上角指示标记 -->
    <div class="guide-header">
      <div class="arrow-container">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" class="animated-arrow">
          <path d="M7 17L17 7M17 7H9M17 7V15" stroke="#E60012" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <!-- 引导卡片 -->
    <div class="guide-body">
      <div class="icon-circle">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="#E60012" stroke-width="2"/>
          <path d="M12 8V12L15 15" stroke="#E60012" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      
      <h2 class="guide-title gradient-title">请在浏览器中打开</h2>
      
      <div class="step-list">
        <div class="step-item">
          <span class="step-num">1</span>
          <span>点击右上角 <strong class="highlight">「...」</strong> 按钮</span>
        </div>
        <div class="step-item">
          <span class="step-num">2</span>
          <span>选择 <strong class="highlight">「在浏览器中打开」</strong> 即可继续体验</span>
        </div>
      </div>

      <div class="tip-box">
        建议使用系统默认浏览器打开，以获得更流畅完整的阅读体验。
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { isWechat } from '../utils/env'
import { cleanSearchParams } from '../utils/crypto'

onMounted(() => {
  // 如果不是微信环境，无需引导，可自动切回主页
  if (!isWechat()) {
    const searchParams = new URLSearchParams(window.location.search)
    const cleanSearch = cleanSearchParams(searchParams).toString()
    const search = cleanSearch ? `?${cleanSearch}` : ''
    const baseUrl = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    window.location.replace(`${baseUrl}go${search}`)
  }
})
</script>

<style scoped>
.browser-guide-mask {
  position: fixed;
  inset: 0;
  z-index: 9999;
  width: 100vw;
  height: 100vh;
  background: rgba(247, 248, 250, 0.96);
  backdrop-filter: blur(15px);
  display: flex;
  flex-direction: column;
  padding: 24px;
  overflow: hidden;
}

.guide-header {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  padding-right: 12px;
}

.arrow-container {
  padding: 10px;
  background: #FFF1F0;
  border-radius: 50%;
  border: 1px solid rgba(230, 0, 18, 0.2);
  box-shadow: 0 4px 12px rgba(230, 0, 18, 0.15);
}

.animated-arrow {
  animation: floatArrow 1.2s ease-in-out infinite alternate;
}

@keyframes floatArrow {
  0% { transform: translate(0, 0); }
  100% { transform: translate(6px, -6px); }
}

.guide-body {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.icon-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #FFF1F0;
  border: 1px solid rgba(230, 0, 18, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.guide-title {
  font-size: 22px;
  font-weight: 800;
  margin-bottom: 28px;
}

.step-list {
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #FFFFFF;
  border: 1px solid rgba(230, 0, 18, 0.08);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  border-radius: 16px;
  padding: 16px 20px;
  font-size: 15px;
  color: var(--text-main);
  text-align: left;
}

.step-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--primary-gradient);
  color: #FFFFFF;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
}

.highlight {
  color: var(--primary-color);
  font-weight: 600;
}

.tip-box {
  max-width: 320px;
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
  background: #FFF1F0;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid rgba(230, 0, 18, 0.1);
}
</style>
