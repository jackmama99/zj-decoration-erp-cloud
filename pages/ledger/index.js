const storage = require('../../utils/storage')
Page({
  data: { ledgers: [], projects: [], filter: '全部', filters: ['全部', '收入', '支出'], income: 0, expense: 0, showModal: false, form: { project: '', projectId: '', type: '材料支出', subject: '', amount: '', remark: '' }, types: ['客户收款', '设计收款', '材料支出', '人工支出', '其他支出'] },
  onShow() { storage.hydrate().then(() => this.load()) },
  load() { const ledgers = storage.read('ledgers'); const projects = storage.read('projects'); const income = ledgers.filter(item => item.type.includes('收款')).reduce((sum, item) => sum + Number(item.amount || 0), 0); const expense = ledgers.filter(item => !item.type.includes('收款')).reduce((sum, item) => sum + Number(item.amount || 0), 0); const displayLedgers = ledgers.map(item => ({ ...item, isIncome: item.type.includes('收款'), sign: item.type.includes('收款') ? '+' : '-' }))
    this.setData({ ledgers, displayLedgers, projects, income, expense, form: { ...this.data.form, project: this.data.form.project || (projects[0] && projects[0].name) || '', projectId: this.data.form.projectId || (projects[0] && projects[0].id) || '' } }) },
  changeFilter(e) { this.setData({ filter: e.currentTarget.dataset.filter }) },
  visible(item) { if (this.data.filter === '全部') return true; return this.data.filter === '收入' ? item.type.includes('收款') : !item.type.includes('收款') },
  openCreate() { this.setData({ showModal: true }) }, closeModal() { this.setData({ showModal: false }) },
  input(e) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  pickProject(e) { const project = this.data.projects[e.detail.value]; this.setData({ 'form.project': project.name, 'form.projectId': project.id }) },
  pickType(e) { this.setData({ 'form.type': this.data.types[e.detail.value] }) },
  saveLedger() { const { form, ledgers } = this.data; if (!form.subject || !form.amount) { wx.showToast({ title: '请填写事项和金额', icon: 'none' }); return } const item = { id: `JZ-${Date.now()}`, projectId: form.projectId || '', project: form.project || '未关联项目', type: form.type, subject: form.subject, amount: Number(form.amount), date: storage.today(), operator: '李工', remark: form.remark || '' }; storage.write('ledgers', [item, ...ledgers]); storage.cloudUpsert('ledgers', item); this.setData({ showModal: false, form: { project: form.project, type: '材料支出', subject: '', amount: '', remark: '' } }, () => { this.load(); wx.showToast({ title: '已记一笔', icon: 'success' }) }) }
})
