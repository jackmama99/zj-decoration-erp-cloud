const cloud = require('wx-server-sdk')
const seed = require('./seed')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const COLLECTIONS = ['projects', 'quotes', 'tasks', 'purchases', 'ledgers']
const DEFAULT_WORKSPACE = process.env.WORKSPACE_ID || 'workspace-demo'

function clone(value) { return JSON.parse(JSON.stringify(value)) }
function context() { return cloud.getWXContext() }
function now() { return new Date().toISOString() }
function currentWorkspace(event, user) { return (user && user.workspaceId) || event.workspaceId || DEFAULT_WORKSPACE }
function validCollection(name) { return COLLECTIONS.includes(name) }
function cleanRecord(record, openid, workspaceId) {
  const value = clone(record || {})
  delete value._id
  delete value._openid
  value.workspaceId = workspaceId
  value._openid = openid
  value.updatedAt = now()
  return value
}

function validateRecord(collection, record) {
  if (!record || !record.id) throw new Error('missing_record_id')
  const statusMap = {
    projects: ['待沟通', '设计中', '施工中', '待验收', '已完工'],
    quotes: ['待确认', '已签约', '已完成'],
    tasks: ['待处理', '进行中', '待验收', '已完成'],
    purchases: ['待付款', '已入库', '已付款']
  }
  if (record.status && statusMap[collection] && !statusMap[collection].includes(record.status)) throw new Error('invalid_status')
  if (['quotes', 'purchases', 'ledgers'].includes(collection) && Number(record.amount || record.total || 0) < 0) throw new Error('invalid_amount')
  if (collection === 'projects' && (!record.name || !record.customer)) throw new Error('invalid_project')
  if (collection !== 'projects' && !record.projectId) throw new Error('missing_project_id')
}

async function findOne(collection, where) {
  const result = await db.collection(collection).where(where).limit(1).get()
  return result.data && result.data[0]
}

async function listCollection(collection, workspaceId) {
  if (!validCollection(collection)) throw new Error('invalid_collection')
  const result = await db.collection(collection).where({ workspaceId }).orderBy('updatedAt', 'desc').limit(1000).get()
  return result.data || []
}

async function ensureUser(openid, profile = {}, workspaceId = DEFAULT_WORKSPACE) {
  if (!openid) throw new Error('missing_openid')
  const existing = await findOne('users', { _openid: openid })
  if (!existing) {
    const userCount = await db.collection('users').count()
    const allowNewUsers = process.env.ALLOW_NEW_USERS === 'true'
    if (userCount.total > 0 && !allowNewUsers) throw new Error('user_not_invited')
  }
  const payload = {
    name: profile.name || (existing && existing.name) || '新成员',
    role: (existing && existing.role) || '老板',
    company: (existing && existing.company) || process.env.COMPANY_NAME || '筑家装饰工程',
    avatarUrl: profile.avatarUrl || (existing && existing.avatarUrl) || '',
    workspaceId,
    updatedAt: now()
  }
  if (existing) {
    await db.collection('users').doc(existing._id).update({ data: payload })
    return { ...existing, ...payload }
  }
  const added = await db.collection('users').add({ data: { ...payload, _openid: openid, createdAt: now() } })
  return { _id: added._id, _openid: openid, ...payload }
}

async function appendActivity(openid, workspaceId, action, collection, recordId) {
  try {
    await db.collection('activities').add({ data: { _openid: openid, workspaceId, action, collection, recordId, createdAt: now() } })
  } catch (error) {
    // 活动日志集合尚未建立时不阻断主业务写入
  }
}

async function seedWorkspace(openid, workspaceId) {
  const existing = await listCollection('projects', workspaceId)
  if (existing.length) return false
  for (const collection of COLLECTIONS) {
    const rows = seed[collection] || []
    if (!rows.length) continue
    await Promise.all(rows.map((record) => db.collection(collection).add({ data: cleanRecord(record, openid, workspaceId) })))
  }
  return true
}

async function bootstrap(event) {
  const { OPENID } = context()
  const user = await ensureUser(OPENID, event.profile || {}, DEFAULT_WORKSPACE)
  const workspaceId = currentWorkspace(event, user)
  await seedWorkspace(OPENID, workspaceId)
  const collections = {}
  await Promise.all(COLLECTIONS.map(async (collection) => { collections[collection] = await listCollection(collection, workspaceId) }))
  return { ok: true, user: { name: user.name, role: user.role, company: user.company, avatarUrl: user.avatarUrl, workspaceId }, collections, cloud: true }
}

async function upsert(event) {
  const { OPENID } = context()
  const collection = event.collection
  if (!validCollection(collection)) throw new Error('invalid_collection')
  const user = await ensureUser(OPENID)
  const workspaceId = currentWorkspace(event, user)
  const payload = cleanRecord(event.record, OPENID, workspaceId)
  validateRecord(collection, payload)
  const existing = await findOne(collection, { id: payload.id, workspaceId })
  if (existing) await db.collection(collection).doc(existing._id).update({ data: payload })
  else await db.collection(collection).add({ data: payload })
  await appendActivity(OPENID, workspaceId, 'upsert', collection, payload.id)
  return { ok: true, collection, record: payload }
}

async function upsertUser(event) {
  const { OPENID } = context()
  const user = await ensureUser(OPENID, event.profile || {}, DEFAULT_WORKSPACE)
  return { ok: true, user: { name: user.name, role: user.role, company: user.company, avatarUrl: user.avatarUrl, workspaceId: user.workspaceId } }
}

async function resetDemo() {
  const { OPENID } = context()
  const user = await ensureUser(OPENID)
  const workspaceId = currentWorkspace({}, user)
  for (const collection of COLLECTIONS) {
    await db.collection(collection).where({ workspaceId }).remove()
    const rows = seed[collection] || []
    if (rows.length) await Promise.all(rows.map((record) => db.collection(collection).add({ data: cleanRecord(record, OPENID, workspaceId) })))
  }
  await appendActivity(OPENID, workspaceId, 'reset_demo', 'workspace', workspaceId)
  return { ok: true }
}

exports.main = async (event = {}) => {
  try {
    switch (event.action) {
      case 'bootstrap': return await bootstrap(event)
      case 'upsert': return await upsert(event)
      case 'upsertUser': return await upsertUser(event)
      case 'resetDemo': return await resetDemo()
      default: throw new Error('unknown_action')
    }
  } catch (error) {
    console.error('erp cloud function error', error)
    return { ok: false, error: error.message || 'unknown_error' }
  }
}
