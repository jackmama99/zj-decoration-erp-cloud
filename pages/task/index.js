const storage = require('../../utils/storage')

Page({
  data: { tasks: [], filtered: [], projects: [], activeFilter: '全部', filters: ['全部', '待处理', '进行中', '待验收', '已完成'], showModal: false, selected: null, form: { project: '', projectId: '', stage: '设计', title: '', assignee: '李工', dueDate: '', note: '' }, stages: ['设计', '拆改', '水电', '泥木', '安装', '验收'] },
  onLoad() { storage.hydrate().then(() => this.load()) },
  load() {
    const projects = storage.read('projects')
    const today = storage.today()
    const tasks = storage.read('tasks').map(item => ({ ...item, overdue: item.status !== '已完成' && item.dueDate < today }))
    const overdueCount = tasks.filter(item => item.overdue).length
    const acceptanceCount = tasks.filter(item => item.status === '待验收').length
    this.setData({ tasks, overdueCount, acceptanceCount, projects, form: { ...this.data.form, project: this.data.form.project || (projects[0] && projects[0].name) || '', projectId: this.data.form.projectId || (projects[0] && projects[0].id) || '' } }, this.applyFilter)
  },
  applyFilter() { const { tasks, activeFilter } = this.data; this.setData({ filtered: activeFilter === '全部' ? tasks : tasks.filter(item => item.status === activeFilter) }) },
  selectFilter(e) { this.setData({ activeFilter: e.currentTarget.dataset.filter }, this.applyFilter) },
  openDetail(e) { this.setData({ selected: this.data.tasks.find(item => item.id === e.currentTarget.dataset.id) }) },
  closeDetail() { this.setData({ selected: null }) },
  advanceTask() {
    const selected = this.data.selected
    const flow = ['待处理', '进行中', '待验收', '已完成']
    const next = flow[Math.min(flow.indexOf(selected.status) + 1, flow.length - 1)]
    if (next === selected.status) { wx.showToast({ title: '任务已完成', icon: 'none' }); return }
    const tasks = this.data.tasks.map(item => item.id === selected.id ? { ...item, status: next, overdue: false } : item)
    storage.write('tasks', tasks.map(({ overdue, ...item }) => item)); storage.cloudUpsert('tasks', tasks.find(item => item.id === selected.id))
    this.setData({ tasks, selected: { ...selected, status: next, overdue: false } }, this.applyFilter)
    wx.showToast({ title: `任务已${next}`, icon: 'success' })
  },
  openCreate() { this.setData({ showModal: true, form: { project: (this.data.projects[0] && this.data.projects[0].name) || '', projectId: (this.data.projects[0] && this.data.projects[0].id) || '', stage: '设计', title: '', assignee: '李工', dueDate: '', note: '' } }) },
  closeModal() { this.setData({ showModal: false }) },
  input(e) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  pickProject(e) { const project = this.data.projects[e.detail.value]; this.setData({ 'form.project': project.name, 'form.projectId': project.id }) },
  pickStage(e) { this.setData({ 'form.stage': this.data.stages[e.detail.value] }) },
  saveTask() {
    const { form, tasks } = this.data
    if (!form.project || !form.title || !form.dueDate) { wx.showToast({ title: '请选择项目并填写任务和截止日期', icon: 'none' }); return }
    const item = { id: `TASK-${Date.now()}`, projectId: form.projectId || '', project: form.project, stage: form.stage, title: form.title, assignee: form.assignee || '李工', status: '待处理', priority: '中', dueDate: form.dueDate, note: form.note || '' }
    storage.write('tasks', [item, ...tasks.map(({ overdue, ...task }) => task)]); storage.cloudUpsert('tasks', item)
    this.setData({ showModal: false }, () => { this.load(); wx.showToast({ title: '任务已创建', icon: 'success' }) })
  }
})
