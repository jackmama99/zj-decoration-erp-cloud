const storage = require('../../utils/storage')

Page({
  data: {
    quotes: [], filtered: [], projects: [], activeFilter: '全部', filters: ['全部', '待确认', '已签约', '已完成'],
    totalAmount: 0, signedAmount: 0, showModal: false, selected: null,
    form: { project: '', projectId: '', customer: '', total: '', note: '' }
  },
  onLoad() { storage.hydrate().then(() => this.load()) },
  load() {
    const quotes = storage.read('quotes')
    const projects = storage.read('projects')
    const totalAmount = quotes.reduce((sum, item) => sum + Number(item.total || 0), 0)
    const signedAmount = quotes.filter(item => item.status !== '待确认').reduce((sum, item) => sum + Number(item.total || 0), 0)
    this.setData({ quotes, projects, totalAmount, signedAmount, form: { ...this.data.form, project: this.data.form.project || (projects[0] && projects[0].name) || '', projectId: this.data.form.projectId || (projects[0] && projects[0].id) || '' } }, this.applyFilter)
  },
  applyFilter() { const { quotes, activeFilter } = this.data; this.setData({ filtered: activeFilter === '全部' ? quotes : quotes.filter(item => item.status === activeFilter) }) },
  selectFilter(e) { this.setData({ activeFilter: e.currentTarget.dataset.filter }, this.applyFilter) },
  openDetail(e) { const selected = this.data.quotes.find(item => item.id === e.currentTarget.dataset.id); this.setData({ selected }) },
  closeDetail() { this.setData({ selected: null }) },
  confirmQuote() {
    const selected = this.data.selected
    if (!selected || selected.status === '已完成') return
    const status = selected.status === '待确认' ? '已签约' : '已完成'
    const quotes = this.data.quotes.map(item => item.id === selected.id ? { ...item, status } : item)
    storage.write('quotes', quotes)
    storage.cloudUpsert('quotes', quotes.find(item => item.id === selected.id))
    this.setData({ quotes, selected: { ...selected, status } }, this.applyFilter)
    wx.showToast({ title: status === '已签约' ? '已生成合同' : '已标记完成', icon: 'success' })
  },
  openCreate() { this.setData({ showModal: true, form: { project: (this.data.projects[0] && this.data.projects[0].name) || '', projectId: (this.data.projects[0] && this.data.projects[0].id) || '', customer: '', total: '', note: '' } }) },
  closeModal() { this.setData({ showModal: false }) },
  input(e) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  pickProject(e) { const project = this.data.projects[e.detail.value]; this.setData({ 'form.project': project.name, 'form.projectId': project.id, 'form.customer': project.customer }) },
  saveQuote() {
    const { form, quotes } = this.data
    if (!form.project || !form.total) { wx.showToast({ title: '请选择项目并填写总价', icon: 'none' }); return }
    const item = { id: `QT-${Date.now()}`, projectId: form.projectId || '', project: form.project, customer: form.customer || '待补充', version: 'V1', status: '待确认', total: Number(form.total), paid: 0, updatedAt: storage.today(), itemCount: 1, note: form.note || '', items: [{ name: form.note || '整装报价', category: '待拆分', amount: Number(form.total) }] }
    storage.write('quotes', [item, ...quotes])
    storage.cloudUpsert('quotes', item)
    this.setData({ showModal: false }, () => { this.load(); wx.showToast({ title: '报价已创建', icon: 'success' }) })
  }
})
