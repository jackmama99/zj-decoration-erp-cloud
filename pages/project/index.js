const storage = require('../../utils/storage')

Page({
  data: {
    projects: [],
    filteredProjects: [],
    activeFilter: '全部',
    filters: ['全部', '施工中', '设计中', '待验收', '待沟通'],
    search: '',
    showModal: false,
    form: { name: '', customer: '', address: '', budget: '', manager: '李工' },
    selected: null
  },
  onShow() { storage.hydrate().then(() => this.load()) },
  load() {
    const projects = storage.read('projects')
    const budgetTotal = projects.reduce((sum, item) => sum + Number(item.budget || 0), 0)
    this.setData({ projects, budgetTotal }, this.applyFilter)
  },
  applyFilter() {
    const { projects, activeFilter, search } = this.data
    const keyword = (search || '').trim().toLowerCase()
    const filteredProjects = projects.filter((project) => {
      const matchStatus = activeFilter === '全部' || project.status === activeFilter
      const haystack = `${project.name}${project.customer}${project.address}`.toLowerCase()
      return matchStatus && (!keyword || haystack.includes(keyword))
    })
    this.setData({ filteredProjects })
  },
  selectFilter(e) { this.setData({ activeFilter: e.currentTarget.dataset.filter }, this.applyFilter) },
  onSearch(e) { this.setData({ search: e.detail.value }, this.applyFilter) },
  openCreate() { this.setData({ showModal: true, form: { name: '', customer: '', address: '', budget: '', manager: '李工' } }) },
  closeModal() { this.setData({ showModal: false }) },
  input(e) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  saveProject() {
    const { form, projects } = this.data
    if (!form.name || !form.customer || !form.address) { wx.showToast({ title: '请先填写项目、客户和地址', icon: 'none' }); return }
    const project = {
      id: `P-${Date.now()}`,
      name: form.name,
      customer: form.customer,
      address: form.address,
      manager: form.manager || '李工',
      status: '待沟通',
      progress: 0,
      budget: Number(form.budget || 0),
      spent: 0,
      startDate: storage.today(),
      endDate: '',
      color: '#8a9a97'
    }
    storage.write('projects', [project, ...projects]); storage.cloudUpsert('projects', project)
    this.setData({ showModal: false }, () => { this.load(); wx.showToast({ title: '项目已创建', icon: 'success' }) })
  },
  showDetail(e) { const selected = this.data.projects.find(item => item.id === e.currentTarget.dataset.id); this.setData({ selected }) },
  closeDetail() { this.setData({ selected: null }) },
  goQuote() { wx.navigateTo({ url: '/pages/quote/index' }) },
  goTask() { wx.navigateTo({ url: '/pages/task/index' }) },
  updateStatus() {
    const { selected, projects } = this.data
    const flow = ['待沟通', '设计中', '施工中', '待验收', '已完工']
    const current = flow.indexOf(selected.status)
    const next = flow[Math.min(current + 1, flow.length - 1)]
    if (next === selected.status) { wx.showToast({ title: '项目已是完工状态', icon: 'none' }); return }
    const updated = projects.map(item => item.id === selected.id ? { ...item, status: next, progress: next === '设计中' ? 26 : next === '施工中' ? 68 : next === '待验收' ? 94 : next === '已完工' ? 100 : 0 } : item)
    storage.write('projects', updated)
    storage.cloudUpsert('projects', updated.find(item => item.id === selected.id))
    this.setData({ selected: { ...selected, status: next, progress: next === '设计中' ? 26 : next === '施工中' ? 68 : next === '待验收' ? 94 : next === '已完工' ? 100 : 0 }, projects: updated }, this.applyFilter)
    wx.showToast({ title: `已更新为${next}`, icon: 'success' })
  }
})
