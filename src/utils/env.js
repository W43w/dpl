/**
 * 环境检测与风险评估工具
 */

export function isWechat() {
  const ua = navigator.userAgent.toLowerCase()
  return ua.includes('micromessenger')
}

export function isWorkWechat() {
  const ua = navigator.userAgent.toLowerCase()
  return ua.includes('wxwork')
}

export function isQQ() {
  const ua = navigator.userAgent.toLowerCase()
  return ua.includes('qq/') || ua.includes('mqqbrowser')
}

export function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * 风险环境综合评估
 * 如果在微信/企微且带有特定标志，返回高风险标识
 */
export function isRiskEnvironment() {
  const urlParams = new URLSearchParams(window.location.search)
  const forceExternal = urlParams.get('force_external') === '1'
  const isWechatEnv = isWechat()
  
  return forceExternal || (isWechatEnv && urlParams.get('risk') === 'high')
}
