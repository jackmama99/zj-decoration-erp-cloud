const storage = require('../../utils/storage')
Page({
  data: { purchases: [], filtered: [], activeFilter: '全部', filters: ['全部', '待付款', '已入库', '已付款'], showModal: false, projects: [], form: { project: '', projectId: '', category: '', supplier: '', amount: '', note: '' } },
  onShow() { storage.hydrate().then(() => this.load()) },
  load() { const purchases = storage.read('purchases'); const projects = storage.read('projects'); const pendingCount = purchases.filter(item => item.status === '待付款').length
    this.setData({ purchases, projects, pendingCount, form: { ...this.data.form, project: this.data.form.project || (projects[0] && projects[0].name) || '', projectId: this.data.form.projectId || (projects[0] && projects[0].id) || '' } }, this.applyFilter) },
  applyFilter() { const { purchases, activeFilter } = this.data; this.setData({ filtered: activeFilter === '全部' ? purchases : purchases.filter(item => item.status === activeFilter) }) },
  selectFilter(e) { this.setData({ activeFilter: e.currentTarget.dataset.filter }, this.applyFilter) },
  openCreate() { this.setData({ showModal: true }) },
  closeModal() { this.setData({ showModal: false }) },
  input(e) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  pickProject(e) { const project = this.data.projects[e.detail.value]; this.setData({ 'form.project': project.name, 'form.projectId': project.id }) },
  savePurchase() { const { form, purchases } = this.data; if (!form.category || !form.supplier || !form.amount) { wx.showToast({ title: '请填写品类、供应商和金额', icon: 'none' }); return } const item = { id: `CG-${Date.now().toString().slice(-6)}`, projectId: form.projectId || '', project: form.project || '未关联项目', category: form.category, supplier: form.supplier, amount: Number(form.amount), status: '待付款', date: storage.today(), owner: '李工', note: form.note || '' }; storage.write('purchases', [item, ...purchases]); storage.cloudUpsert('purchases', item); this.setData({ showModal: false, form: { project: form.project, category: '', supplier: '', amount: '', note: '' } }, () => { this.load(); wx.showToast({ title: '采购单已创建', icon: 'success' }) }) },
  markReceived(e) { const id = e.currentTarget.dataset.id; const purchases = this.data.purchases.map(item => item.id === id ? { ...item, status: item.status === '待付款' ? '已入库' : '已付款' } : item); storage.write('purchases', purchases); const updated = purchases.find(item => item.id === id); storage.cloudUpsert('purchases', updated); this.setData({ purchases }, this.applyFilter); wx.showToast({ title: '状态已更新', icon: 'success' }) }
})
