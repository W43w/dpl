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
        <p class="app-desc">汇聚优质专栏与数字内容服务。本页面为服务入口，完整内容将在下方标注的站点展示。</p>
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

      <section class="access-card" aria-label="进入服务">
        <p v-if="isLoadingConfig" class="status-text">正在获取服务地址…</p>

        <template v-else-if="loadError">
          <p class="status-text error-text">服务地址暂时无法获取，请稍后重试。</p>
          <button class="retry-btn" type="button" @click="retryFetch">重新获取</button>
        </template>

        <template v-else>
          <a
            class="enter-link"
            :href="resolvedTargetUrl"
            rel="noopener noreferrer"
            @click="handleEnter"
          >
            前往数字脉动服务页面
          </a>
          <p class="link-note">点击后将离开当前页面，访问 {{ targetHost }}。内容与服务由该站点提供。</p>
        </template>
      </section>

      <p class="privacy-note">
        我们仅保存链接中携带的推广来源参数用于归属统计，不获取微信账号、头像、昵称或好友关系等信息。
      </p>

      <footer class="footer-note">© 2026 数字脉动内容服务平台 · 专注优质数字阅读体验</footer>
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
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { saveAffiliateRelation, getAffiliateRelation } from '../utils/storage'
import { generateRandomToken, buildQueryString, isIgnoredParam } from '../utils/crypto'

const logoUrl = `${import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`}logo.png`

const resolvedTargetUrl = ref('')
const isLoadingConfig = ref(true)
const loadError = ref(false)
let retryTimer = null
let retryCount = 0

const targetHost = computed(() => {
  try {
    return new URL(resolvedTargetUrl.value).hostname
  } catch {
    return ''
  }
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
 * 根据业务域名配置组装完整的落地页地址（保留链接传入的参数）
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
 * 获取业务域名配置。仅用于展示可访问的服务地址，不做自动跳转。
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

async function loadConfig() {
  isLoadingConfig.value = true
  loadError.value = false

  const ok = await fetchDomainConfig()
  if (ok) {
    isLoadingConfig.value = false
    return
  }

  if (retryCount < 2) {
    retryCount++
    retryTimer = setTimeout(loadConfig, 1000 * retryCount)
    return
  }

  isLoadingConfig.value = false
  loadError.value = true
}

function retryFetch() {
  if (retryTimer) clearTimeout(retryTimer)
  retryCount = 0
  loadConfig()
}

function handleEnter() {
  const info = getResolvedScanInfo()
  if (info.brokerageUserId) {
    saveAffiliateRelation(info.brokerageUserId, info.deptId, info.scan)
  }
}

onMounted(() => {
  const info = getResolvedScanInfo()
  if (info.brokerageUserId) {
    saveAffiliateRelation(info.brokerageUserId, info.deptId, info.scan)
  }
  loadConfig()
})

onUnmounted(() => {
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

.access-card {
  width: 100%;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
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

.enter-link {
  display: inline-block;
  background: var(--btn-gradient);
  border-radius: 24px;
  padding: 12px 36px;
  color: var(--text-light);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: var(--btn-shadow);
  letter-spacing: 0.5px;
  transition: opacity 0.2s ease;
}

.enter-link:active {
  opacity: 0.9;
}

.link-note {
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-muted);
}

.privacy-note {
  margin-top: 20px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--text-muted);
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
