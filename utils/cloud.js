const config = require('./config')
const CLOUD_ENABLED = true
let initialized = false

function init() {
  if (initialized) return true
  if (!CLOUD_ENABLED || !wx.cloud || typeof wx.cloud.init !== 'function') return false
  try {
    const options = { traceUser: true }
    if (config.cloudEnv) options.env = config.cloudEnv
    wx.cloud.init(options)
    initialized = true
    return true
  } catch (error) {
    console.warn('wx.cloud.init failed', error)
    return false
  }
}

function available() { return init() && typeof wx.cloud.callFunction === 'function' }
function login() {
  if (typeof wx.login !== 'function') return Promise.resolve({ ok: false, skipped: true })
  return new Promise((resolve, reject) => wx.login({ success: resolve, fail: reject }))
}
function call(action, data = {}) {
  if (!available()) return Promise.reject(new Error('cloud_unavailable'))
  return wx.cloud.callFunction({ name: 'erp', data: { action, ...data } }).then((result) => {
    const payload = result && result.result
    if (!payload || payload.ok === false) throw new Error(payload && payload.error ? payload.error : 'cloud_call_failed')
    return payload
  })
}
module.exports = { init, available, login, call }
