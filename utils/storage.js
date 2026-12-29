const cloud = require('./cloud')
const KEYS = {
  projects: 'zj_erp_projects',
  purchases: 'zj_erp_purchases',
  ledgers: 'zj_erp_ledgers',
  quotes: 'zj_erp_quotes',
  tasks: 'zj_erp_tasks',
  user: 'zj_erp_user',
  cloudMode: 'zj_erp_cloud_mode'
}

const seed = {
  projects: [
    { id: 'P-202612-001', name: '滨江花园 3-2-801', customer: '张先生', address: '滨江花园 3 栋 2 单元 801', manager: '李工', status: '施工中', progress: 68, budget: 286000, spent: 164820, startDate: '2026-11-18', endDate: '2027-02-15', color: '#0f766e' },
    { id: 'P-202612-002', name: '望江府 12-1802', customer: '王女士', address: '望江府 12 栋 1802', manager: '周工', status: '设计中', progress: 26, budget: 198000, spent: 21600, startDate: '2026-12-04', endDate: '2027-03-12', color: '#bd7b1b' },
    { id: 'P-202611-006', name: '云栖台 5-1-302', customer: '陈先生', address: '云栖台 5 栋 1 单元 302', manager: '李工', status: '待验收', progress: 94, budget: 325000, spent: 299800, startDate: '2026-09-21', endDate: '2026-12-30', color: '#4e7893' }
  ],
  purchases: [
    { id: 'CG-00128', projectId: 'P-202612-001', project: '滨江花园 3-2-801', category: '木工材料', supplier: '森源板材', amount: 18600, status: '待付款', date: '2026-12-29', owner: '李工', note: '柜体生态板、封边条' },
    { id: 'CG-00127', projectId: 'P-202612-002', project: '望江府 12-1802', category: '水电材料', supplier: '宏达建材', amount: 8450, status: '已入库', date: '2026-12-28', owner: '周工', note: 'PPR 管、线管及配件' },
    { id: 'CG-00126', projectId: 'P-202611-006', project: '云栖台 5-1-302', category: '主材', supplier: '简一瓷砖', amount: 32600, status: '已付款', date: '2026-12-26', owner: '李工', note: '客餐厅地砖及卫生间墙砖' },
    { id: 'CG-00125', projectId: 'P-202612-001', project: '滨江花园 3-2-801', category: '辅材', supplier: '万顺五金', amount: 2680, status: '已入库', date: '2026-12-24', owner: '赵师傅', note: '螺丝、胶类、保护膜' }
  ],
  ledgers: [
    { id: 'JZ-20261229-01', projectId: 'P-202612-001', project: '滨江花园 3-2-801', type: '人工支出', subject: '木工阶段一批', amount: 12800, date: '2026-12-29', operator: '李工', remark: '按节点支付' },
    { id: 'JZ-20261228-02', projectId: 'P-202612-002', project: '望江府 12-1802', type: '设计收款', subject: '方案定金', amount: 18000, date: '2026-12-28', operator: '周工', remark: '微信转账' },
    { id: 'JZ-20261227-01', projectId: 'P-202611-006', project: '云栖台 5-1-302', type: '材料支出', subject: '洁具尾款', amount: 6200, date: '2026-12-27', operator: '李工', remark: '对公付款' },
    { id: 'JZ-20261225-03', projectId: 'P-202612-001', project: '滨江花园 3-2-801', type: '客户收款', subject: '二期工程款', amount: 50000, date: '2026-12-25', operator: '财务', remark: '到账' }
  ],
  quotes: [
    { id: 'BJ-Q-001', projectId: 'P-202612-001', project: '滨江花园 3-2-801', customer: '张先生', version: 'V2', status: '已签约', total: 286000, paid: 150000, updatedAt: '2026-12-28', itemCount: 18, items: [{ name: '拆改工程', category: '基础工程', amount: 42000 }, { name: '水电改造', category: '水电工程', amount: 56000 }, { name: '木作与柜体', category: '木作工程', amount: 98000 }, { name: '主材及安装', category: '主材', amount: 90000 }] },
    { id: 'WJ-Q-001', projectId: 'P-202612-002', project: '望江府 12-1802', customer: '王女士', version: 'V1', status: '待确认', total: 198000, paid: 18000, updatedAt: '2026-12-26', itemCount: 12, items: [{ name: '设计服务', category: '设计', amount: 18000 }, { name: '基础施工', category: '施工', amount: 80000 }, { name: '主材配置', category: '主材', amount: 100000 }] },
    { id: 'YX-Q-003', projectId: 'P-202611-006', project: '云栖台 5-1-302', customer: '陈先生', version: 'V3', status: '已完成', total: 325000, paid: 325000, updatedAt: '2026-12-25', itemCount: 23, items: [{ name: '全案装修', category: '全案', amount: 325000 }] }
  ],
  tasks: [
    { id: 'TASK-001', projectId: 'P-202612-001', project: '滨江花园 3-2-801', stage: '木工', title: '柜体安装与收口', assignee: '赵师傅', status: '进行中', priority: '高', dueDate: '2026-12-31', note: '柜体到场后复尺' },
    { id: 'TASK-002', projectId: 'P-202612-001', project: '滨江花园 3-2-801', stage: '水电', title: '水电隐蔽验收', assignee: '李工', status: '待验收', priority: '高', dueDate: '2027-01-03', note: '准备验收单' },
    { id: 'TASK-003', projectId: 'P-202612-002', project: '望江府 12-1802', stage: '设计', title: '客户确认效果图', assignee: '周工', status: '待处理', priority: '中', dueDate: '2026-12-30', note: '需要客户线上确认' },
    { id: 'TASK-004', projectId: 'P-202611-006', project: '云栖台 5-1-302', stage: '验收', title: '竣工验收与交付', assignee: '李工', status: '已完成', priority: '高', dueDate: '2026-12-27', note: '已归档' }
  ]
}

function clone(value) { return JSON.parse(JSON.stringify(value)) }
function read(name) { const key = KEYS[name]; if (!key) return []; const value = wx.getStorageSync(key); return value && Array.isArray(value) ? value : clone(seed[name] || []) }
function write(name, value) { const key = KEYS[name]; if (!key) return; wx.setStorageSync(key, clone(value)) }
function ensureSeed() { Object.keys(seed).forEach((name) => { if (!wx.getStorageSync(KEYS[name])) write(name, seed[name]) }) }
function reset() { Object.keys(seed).forEach((name) => write(name, seed[name])); wx.removeStorageSync(KEYS.user); wx.setStorageSync(KEYS.cloudMode, false) }
function today() { const d = new Date(); const pad = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
function getUser() { return wx.getStorageSync(KEYS.user) || { name: '李工', role: '项目经理', company: '筑家装饰工程', loggedIn: false } }
function setUser(user) { wx.setStorageSync(KEYS.user, clone(user)); return user }
function cloudMode() { return Boolean(wx.getStorageSync(KEYS.cloudMode)) }
function setCloudMode(value) { wx.setStorageSync(KEYS.cloudMode, Boolean(value)) }
async function hydrate() {
  if (!cloud.available()) return { ok: false, local: true }
  try {
    await cloud.login()
    const result = await cloud.call('bootstrap')
    const collections = result.collections || {}
    Object.keys(seed).forEach((name) => { if (Array.isArray(collections[name])) write(name, collections[name]) })
    if (result.user) setUser({ ...getUser(), ...result.user, loggedIn: true })
    setCloudMode(true)
    return { ok: true, cloud: true }
  } catch (error) {
    console.warn('cloud bootstrap failed, use local cache', error)
    setCloudMode(false)
    return { ok: false, local: true, error }
  }
}
async function cloudUpsert(collection, record) {
  if (!cloud.available()) return { ok: false, local: true }
  try { const result = await cloud.call('upsert', { collection, record }); setCloudMode(true); return result } catch (error) { console.warn('cloud upsert failed', error); setCloudMode(false); return { ok: false, error } }
}
async function cloudUpsertMany(collection, records) {
  if (!Array.isArray(records) || !records.length) return { ok: true, skipped: true }
  const results = await Promise.all(records.map((record) => cloudUpsert(collection, record)))
  return { ok: results.every((item) => item && item.ok !== false), results }
}
async function cloudUser(profile) {
  if (!cloud.available()) return { ok: false, local: true }
  try { await cloud.login(); const result = await cloud.call('upsertUser', { profile }); if (result.user) setUser({ ...getUser(), ...profile, ...result.user, loggedIn: true }); setCloudMode(true); return result } catch (error) { console.warn('cloud user failed', error); return { ok: false, error } }
}
async function cloudReset() {
  if (!cloud.available()) return { ok: false, local: true }
  try { const result = await cloud.call('resetDemo'); Object.keys(seed).forEach((name) => write(name, seed[name])); setCloudMode(true); return result } catch (error) { console.warn('cloud reset failed', error); return { ok: false, error } }
}
module.exports = { KEYS, seed, read, write, ensureSeed, reset, today, getUser, setUser, cloudMode, hydrate, cloudUpsert, cloudUpsertMany, cloudUser, cloudReset }
