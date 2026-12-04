<template>
  <div class="facade-landing-page">
    <div class="bg-glow glow-1"></div>
    <div class="bg-glow glow-2"></div>

    <div class="content-container">
      <div class="header-group">
        <h1 class="main-title gradient-title">数字脉动</h1>
        <p class="sub-title">让数字 · 产生更大价值</p>
      </div>

      <!-- 品牌卡片 -->
      <div class="app-card">
        <div class="app-icon-wrapper">
          <img class="app-logo" :src="logoUrl" alt="数字脉动" />
        </div>
        <h2 class="app-name">数字脉动 · 内容服务平台</h2>
        <p class="app-desc">汇聚优质专栏与数字内容服务，正在为您加载主页…</p>
      </div>

      <!-- 环形倒计时 -->
      <div class="countdown-section">
        <div class="progress-ring-container">
          <svg class="progress-ring" viewBox="0 0 100 100">
            <circle class="progress-ring-bg" cx="50" cy="50" r="40"></circle>
            <circle class="progress-ring-circle" cx="50" cy="50" r="40" :style="{ strokeDashoffset: strokeDashoffset }">
            </circle>
          </svg>
          <span class="countdown-number">{{ countdown >= 0 ? countdown : 0 }}</span>
        </div>
        <p class="countdown-tip">
          {{ (isRedirecting || shouldRedirect) ? '正在打开服务页面...' : `${countdown >= 0 ? countdown : 0}秒后自动进入` }}
        </p>
      </div>

      <!-- 立即进入按钮 -->
      <button class="skip-btn" @click="handleSkip" :disabled="isRedirecting || shouldRedirect">
        {{ (isRedirecting || shouldRedirect) ? '进入中...' : '立即进入' }}
      </button>

      <!-- 平台服务说明卡片（充实入口内容，避免空白壳页特征） -->
      <div class="service-intro-card">
        <div class="intro-item">
          <span class="intro-dot"></span>
          <span class="intro-text">原创作者专栏 · 深度行业观察与复盘笔记</span>
        </div>
        <div class="intro-item">
          <span class="intro-dot"></span>
          <span class="intro-text">即时订阅同步 · 支持多端阅读与历史归档查阅</span>
        </div>
        <div class="intro-item">
          <span class="intro-dot"></span>
          <span class="intro-text">合规数字内容 · 专注优质信息整理与交流</span>
        </div>
      </div>

      <p class="footer-note">© 2026 数字脉动内容服务平台 · 专注优质数字阅读体验</p>
      <p class="icp-note">
        <a
          class="icp-link"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
        >
          琼ICP备2026010731号-1
        </a>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { isRiskEnvironment } from '../utils/env'
import { saveAffiliateRelation, getAffiliateRelation } from '../utils/storage'
import { generateRandomToken, buildQueryString, isIgnoredParam } from '../utils/crypto'

const router = useRouter()
const logoUrl = `${import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`}logo.png`

const countdown = ref(10)
const totalTime = ref(10)
const isRedirecting = ref(false)
const shouldRedirect = ref(false)
const resolvedTargetUrl = ref(null)
const isLoadingConfig = ref(true)
let timer = null
let retryTimer = null
let retryCount = 0

const circumference = 2 * Math.PI * 40
const strokeDashoffset = computed(() => {
  return circumference * (1 - countdown.value / totalTime.value)
})

function getResolvedScanInfo() {
  const searchParams = new URLSearchParams(window.location.search)
  const savedRelation = getAffiliateRelation()
  return {
    deptId: searchParams.get('deptId') || searchParams.get('d') || savedRelation.deptId || '',
    scan: searchParams.get('scan') || searchParams.get('s') || savedRelation.scan || '',
    brokerageUserId:
      searchParams.get('brokerageUserId') ||
      searchParams.get('b') ||
      savedRelation.brokerageUserId ||
      ''
  }
}

/**
 * 根据获取到的 active_landing 动态组装完整落地 URL（完整保留所有传入参数与 t/token）
 */
function buildTargetLandingUrl(host) {
  let cleanHost = String(host || window.location.origin).replace(/\/+$/, '')
  let basePrefix = '/h5'
  if (/\/(sdh5|h5)$/i.test(cleanHost)) {
    const match = cleanHost.match(/(\/(?:sdh5|h5))$/i)
    basePrefix = match[1]
    cleanHost = cleanHost.slice(0, -basePrefix.length)
  }

  const searchParams = new URLSearchParams(window.location.search)
  const info = getResolvedScanInfo()
  const scanVal = searchParams.get('scan') || searchParams.get('s')

  let routePath = `${basePrefix}/pages/home/index`
  if (scanVal == '2') {
    routePath = `${basePrefix}/pages/home/detail`
  }

  const passParams = {
    brokerageUserId: info.brokerageUserId,
    deptId: info.deptId,
    scan: info.scan,
    t: Date.now(),
    token: generateRandomToken()
  }

  searchParams.forEach((val, key) => {
    if (!isIgnoredParam(key) && !passParams[key]) {
      passParams[key] = val
    }
  })

  return `${cleanHost}${routePath}?${buildQueryString(passParams)}`
}

/**
 * 动态读取业务域名配置：先尝试当前域同源 /app-api，再兜底请求后端 API 获取 active_landing 并跳转
 */
async function fetchDomainConfig() {
  if (resolvedTargetUrl.value) return

  isLoadingConfig.value = true

  try {
    const apiUrls = [
      'https://api.fcylai.com/app-api/system/business-domain/get-active'
    ]
    for (const url of apiUrls) {
      try {
        const res = await fetch(`${url}?t=${Date.now()}`)
        if (res.ok) {
          const json = await res.json()
          const config = json && (json.data || json)
          if (config && (config.active_landing || config.activeLanding)) {
            const landing = (config.active_landing || config.activeLanding).replace(/\/$/, '')
            resolvedTargetUrl.value = buildTargetLandingUrl(landing)
            isLoadingConfig.value = false
            if (config.countdown_seconds !== undefined && config.countdown_seconds !== null) {
              const targetSeconds = Math.max(10, Number(config.countdown_seconds) || 10)
              totalTime.value = targetSeconds
              countdown.value = targetSeconds
            }
            if (shouldRedirect.value || countdown.value <= 0) {
              executeTargetRedirect()
            }
            return
          }
        }
      } catch (innerErr) {
        // 继续尝试下一个接口
      }
    }
  } catch (err) {
    console.warn('[业务域名配置请求异常]', err.message)
  }

  const delayMs = Math.min(5000, 1000 * Math.pow(2, retryCount))
  retryCount++
  retryTimer = setTimeout(() => {
    fetchDomainConfig()
  }, delayMs)
}

function executeTargetRedirect() {
  if (isRedirecting.value) return

  const info = getResolvedScanInfo()
  if (info.brokerageUserId) {
    saveAffiliateRelation(info.brokerageUserId, info.deptId, info.scan)
  }

  if (resolvedTargetUrl.value) {
    isRedirecting.value = true
    window.location.replace(resolvedTargetUrl.value)
    return
  }

  shouldRedirect.value = true
}

function handleSkip() {
  executeTargetRedirect()
}

onMounted(() => {
  // 1. 风险环境检测
  if (isRiskEnvironment()) {
    router.replace('/guide')
    return
  }

  // 2. 持久化分销关系
  const info = getResolvedScanInfo()
  if (info.brokerageUserId) {
    saveAffiliateRelation(info.brokerageUserId, info.deptId, info.scan)
  }

  // 3. 同源获取业务域名配置
  fetchDomainConfig()

  // 4. 启动倒计时跳转
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      executeTargetRedirect()
    }
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (retryTimer) clearTimeout(retryTimer)
})
</script>

<style scoped>
.facade-landing-page {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  padding: 36px 0 28px;
  background: var(--bg-gradient);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow-x: hidden;
}

.content-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 400px;
  padding: 0 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.header-group {
  margin-bottom: 32px;
}

.main-title {
  font-size: 30px;
  font-weight: 800;
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.sub-title {
  font-size: 14px;
  color: var(--text-muted);
  letter-spacing: 0.5px;
}

.app-card {
  width: 100%;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: var(--card-shadow);
  margin-bottom: 36px;
}

.app-icon-wrapper {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  margin-bottom: 14px;
  box-shadow: 0 6px 16px rgba(230, 0, 18, 0.12);
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.app-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.app-name {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 6px;
}

.app-desc {
  font-size: 13px;
  color: var(--text-muted);
}

.countdown-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28px;
}

.progress-ring-container {
  position: relative;
  width: 90px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.progress-ring {
  transform: rotate(-90deg);
  width: 90px;
  height: 90px;
  overflow: visible;
}

.progress-ring-bg {
  stroke: rgba(230, 0, 18, 0.1);
  stroke-width: 5;
  fill: transparent;
}

.progress-ring-circle {
  stroke: var(--primary-color);
  stroke-width: 5;
  stroke-linecap: round;
  fill: transparent;
  stroke-dasharray: 251.32;
  transition: stroke-dashoffset 1s linear;
}

.countdown-number {
  position: absolute;
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  line-height: 1;
}

.countdown-tip {
  font-size: 13px;
  color: var(--text-regular);
}

.skip-btn {
  background: var(--btn-gradient);
  border: none;
  border-radius: 24px;
  padding: 11px 44px;
  color: var(--text-light);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
  box-shadow: var(--btn-shadow);
  letter-spacing: 0.5px;
}

.skip-btn:active {
  transform: scale(0.96);
  opacity: 0.92;
}

.skip-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.service-intro-card {
  width: 100%;
  margin-top: 24px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
}

.intro-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.intro-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary-color);
  flex-shrink: 0;
}

.intro-text {
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.5;
}

.footer-note {
  margin-top: 18px;
  font-size: 11px;
  color: var(--text-muted);
}

.icp-note {
  margin-top: 6px;
  font-size: 11px;
  color: var(--text-muted);
}

.icp-link {
  color: inherit;
  text-decoration: none;
}

.icp-link:hover {
  text-decoration: underline;
}
</style>
