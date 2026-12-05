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
