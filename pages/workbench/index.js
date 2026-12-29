const storage = require('../../utils/storage')

Page({
  data: {
    projects: [],
    stats: { total: 0, active: 0, receivable: 0, collected: 0 },
    today: '',
    activities: [
      { time: '09:42', title: '滨江花园 3-2-801', detail: '木工节点已更新为进行中', type: '施工' },
      { time: '昨天', title: '望江府 12-1802', detail: '设计定金已到账 ¥18,000', type: '收款' },
      { time: '12-27', title: '云栖台 5-1-302', detail: '发起竣工验收申请', type: '验收' }
    ]
  },
  onShow() {
    storage.ensureSeed()
    storage.hydrate().then(() => {
      const projects = storage.read('projects')
      const receivable = projects.reduce((sum, item) => sum + Number(item.budget || 0), 0)
      const collected = projects.reduce((sum, item) => sum + Number(item.spent || 0), 0)
      this.setData({ projects, today: storage.today(), stats: { total: projects.length, active: projects.filter(item => item.status === '施工中').length, receivable, collected } })
    })
  },
  goProjects() { wx.switchTab({ url: '/pages/project/index' }) },
  goPurchase() { wx.switchTab({ url: '/pages/purchase/index' }) },
  goLedger() { wx.switchTab({ url: '/pages/ledger/index' }) },
  goQuote() { wx.navigateTo({ url: '/pages/quote/index' }) },
  goTask() { wx.navigateTo({ url: '/pages/task/index' }) },
  formatMoney(value) { return Number(value || 0).toLocaleString('zh-CN') }
})
