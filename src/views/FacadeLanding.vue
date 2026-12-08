<template>
  <div class="facade-landing-page">
    <div class="bg-glow glow-1"></div>
    <div class="bg-glow glow-2"></div>

    <main class="content-container">
      <header class="header-group">
        <h1 class="main-title gradient-title">数字脉动</h1>
        <p class="sub-title">让数字 · 产生更大价值</p>
      </header>

      <section class="app-card" aria-label="服务信息">
        <div class="app-icon-wrapper">
          <img class="app-logo" :src="logoUrl" alt="数字脉动" />
        </div>
        <h2 class="app-name">数字脉动 · 内容服务平台</h2>
        <p class="app-desc">汇聚优质专栏与数字内容服务，正在为您加载主页…</p>
      </section>

      <section class="countdown-section" aria-label="进入服务">
        <template v-if="loadError">
          <p class="status-text error-text">服务地址暂时无法获取，请稍后重试。</p>
          <button class="retry-btn" type="button" @click="retryFetch">重新获取</button>
        </template>

        <template v-else>
          <div class="progress-ring-container">
            <svg class="progress-ring" viewBox="0 0 100 100">
              <circle class="progress-ring-bg" cx="50" cy="50" r="40"></circle>
              <circle
                class="progress-ring-circle"
                cx="50"
                cy="50"
                r="40"
                :style="{ strokeDashoffset: strokeDashoffset }"
              ></circle>
            </svg>
            <span class="countdown-number">{{ countdown >= 0 ? countdown : 0 }}</span>
          </div>
          <p class="countdown-tip">
            {{ isRedirecting || shouldRedirect ? '正在打开服务页面...' : `${countdown >= 0 ? countdown : 0}秒后自动进入` }}
          </p>
          <button
            class="skip-btn"
            type="button"
            :disabled="isRedirecting || shouldRedirect"
            @click="handleEnter"
          >
            {{ isRedirecting || shouldRedirect ? '进入中...' : '立即进入' }}
          </button>
        </template>
      </section>

      <section class="service-intro-card" aria-label="服务内容">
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
      </section>

      <footer class="footer-note">© 2026 数字脉动内容服务平台 · 专注优质数字阅读体验</footer>
      <p class="icp-note">
        <a
          class="icp-link"
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
        >
          琼ICP备2026007220号
        </a>
      </p>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { saveAffiliateRelation, getAffiliateRelation } from '../utils/storage'
import {
  generateRandomToken,
  buildQueryString,
  isIgnoredParam,
  decryptScanParams,
  encryptScanParams
} from '../utils/crypto'

const logoUrl = `${import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`}logo.png`

const totalTime = 5
const countdown = ref(totalTime)
const isRedirecting = ref(false)
const shouldRedirect = ref(false)
const resolvedTargetUrl = ref('')
const isLoadingConfig = ref(true)
const loadError = ref(false)
let countdownTimer = null
let retryTimer = null
let retryCount = 0

const circumference = 2 * Math.PI * 40
const strokeDashoffset = computed(() => {
  const remaining = Math.max(0, countdown.value)
  return circumference * (1 - remaining / totalTime)
})

function getResolvedScanInfo() {
  const searchParams = new URLSearchParams(window.location.search)
  const savedRelation = getAffiliateRelation()
  const decoded = decryptScanParams(searchParams.get('p'))
  return {
    deptId: decoded?.deptId || searchParams.get('deptId') || searchParams.get('d') || savedRelation.deptId || '',
    scan: decoded?.scan || searchParams.get('scan') || searchParams.get('s') || savedRelation.scan || '',
    id: decoded?.id || searchParams.get('id') || searchParams.get('materialId') || '',
    brokerageUserId:
      decoded?.brokerageUserId ||
      searchParams.get('brokerageUserId') ||
      searchParams.get('b') ||
      savedRelation.brokerageUserId ||
      ''
  }
}

/**
 * 根据业务域名配置组装完整的落地页地址（将核心扫码参数加密为 ?p=...，并兼容旧明文参数）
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
  const scanVal = info.scan

  let routePath = `${basePrefix}/pages/home/index`
  if (scanVal == '2') {
    routePath = `${basePrefix}/pages/home/detail`
  }

  const passParams = {
    t: Date.now(),
    token: generateRandomToken()
  }

  if (info.deptId || info.scan || info.id || info.brokerageUserId) {
    passParams.p = encryptScanParams({
      deptId: info.deptId,
      scan: info.scan,
      id: info.id,
      brokerageUserId: info.brokerageUserId
    })
  }

  const coreKeys = new Set(['p', 'deptId', 'd', 'scan', 's', 'id', 'materialId', 'brokerageUserId', 'b'])
  searchParams.forEach((val, key) => {
    if (!isIgnoredParam(key) && !coreKeys.has(key) && !passParams[key]) {
      passParams[key] = val
    }
  })

  return `${cleanHost}${routePath}?${buildQueryString(passParams)}`
}

/**
 * 获取业务域名配置并在倒计时结束或用户点击时执行跳转
 */
async function fetchDomainConfig() {
  const apiUrls = ['https://api.fcylai.com/app-api/system/business-domain/get-active']

  for (const url of apiUrls) {
    try {
      const res = await fetch(`${url}?t=${Date.now()}`)
      if (res.ok) {
        const json = await res.json()
        const config = json && (json.data || json)
        if (config && (config.active_landing || config.activeLanding)) {
          const landing = (config.active_landing || config.activeLanding).replace(/\/$/, '')
          resolvedTargetUrl.value = buildTargetLandingUrl(landing)
          return true
        }
      }
    } catch (innerErr) {
      // 继续尝试下一个接口
    }
  }

  return false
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

function startCountdown() {
  if (countdownTimer) clearInterval(countdownTimer)
  countdown.value = totalTime
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      countdownTimer = null
      executeTargetRedirect()
    }
  }, 1000)
}

async function loadConfig() {
  isLoadingConfig.value = true
  loadError.value = false

  const ok = await fetchDomainConfig()
  if (ok) {
    isLoadingConfig.value = false
    if (shouldRedirect.value || countdown.value <= 0) {
      executeTargetRedirect()
    }
    return
  }

  if (retryCount < 2) {
    retryCount++
    retryTimer = setTimeout(loadConfig, 1000 * retryCount)
    return
  }

  isLoadingConfig.value = false
  loadError.value = true
  shouldRedirect.value = false
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

function retryFetch() {
  if (retryTimer) clearTimeout(retryTimer)
  retryCount = 0
  shouldRedirect.value = false
  loadConfig()
  startCountdown()
}

function handleEnter() {
  executeTargetRedirect()
}

onMounted(() => {
  const info = getResolvedScanInfo()
  if (info.brokerageUserId) {
    saveAffiliateRelation(info.brokerageUserId, info.deptId, info.scan)
  }
  loadConfig()
  startCountdown()
})

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer)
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
  margin-bottom: 20px;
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
  line-height: 1.6;
  color: var(--text-muted);
}

.countdown-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24px;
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
  margin-bottom: 18px;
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

.status-text {
  font-size: 13px;
  color: var(--text-regular);
  line-height: 1.6;
}

.error-text {
  color: var(--primary-color);
}

.retry-btn {
  margin-top: 12px;
  background: transparent;
  border: 1px solid var(--primary-color);
  border-radius: 20px;
  padding: 8px 24px;
  color: var(--primary-color);
  font-size: 14px;
  cursor: pointer;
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
