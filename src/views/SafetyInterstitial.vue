<template>
  <div class="safety-interstitial-page">
    <div class="bg-glow glow-1"></div>
    <div class="bg-glow glow-2"></div>

    <div class="status-card">
      <div class="spinner">
        <div class="double-bounce1"></div>
        <div class="double-bounce2"></div>
      </div>
      <h3 class="status-title gradient-title">正在为您加载服务页面...</h3>
      <p class="status-tip">数字脉动内容服务平台，请稍候</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { cleanSearchParams } from '../utils/crypto'

function resolveAndRedirect() {
  const searchParams = new URLSearchParams(window.location.search)
  const cleanSearch = cleanSearchParams(searchParams).toString()
  const search = cleanSearch ? `?${cleanSearch}` : ''

  fetch('/api/resolve' + search)
    .then(res => res.json())
    .then(data => {
      if (data && data.url) {
        window.location.replace(data.url)
      } else {
        setTimeout(resolveAndRedirect, 1000)
      }
    })
    .catch(() => {
      setTimeout(resolveAndRedirect, 1000)
    })
}

onMounted(() => {
  resolveAndRedirect()
})
</script>

<style scoped>
.safety-interstitial-page {
  position: fixed;
  inset: 0;
  z-index: 99;
  width: 100vw;
  height: 100vh;
  background: var(--bg-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 32px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  box-shadow: var(--card-shadow);
  max-width: 320px;
  width: 88%;
}

.status-title {
  font-size: 17px;
  font-weight: 700;
  margin-top: 24px;
  margin-bottom: 8px;
}

.status-tip {
  font-size: 13px;
  color: var(--text-muted);
}

.spinner {
  width: 44px;
  height: 44px;
  position: relative;
}

.double-bounce1,
.double-bounce2 {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: var(--primary-color);
  opacity: 0.6;
  position: absolute;
  top: 0;
  left: 0;
  animation: sk-bounce 2.0s infinite ease-in-out;
}

.double-bounce2 {
  animation-delay: -1.0s;
}

@keyframes sk-bounce {
  0%, 100% {
    transform: scale(0.0);
  } 50% {
    transform: scale(1.0);
  }
}
</style>
