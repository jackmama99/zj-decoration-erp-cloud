const base = {
  cloudEnv: '',
  appVersion: '0.2.0'
}
let local = {}
try {
  local = require('./config.local')
} catch (error) {
  // 本地覆盖文件被 .gitignore 忽略，缺少时使用安全默认值
}
module.exports = { ...base, ...local }
