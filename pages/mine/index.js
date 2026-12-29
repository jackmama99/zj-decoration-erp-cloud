const storage = require('../../utils/storage')
Page({
  data: { user: { name: '李工', role: '项目经理', company: '筑家装饰工程', loggedIn: false }, projectCount: 0, purchaseCount: 0, ledgerCount: 0, showAbout: false, cloudMode: false },
  onShow() { storage.hydrate().then(() => { this.setData({ user: storage.getUser(), projectCount: storage.read('projects').length, purchaseCount: storage.read('purchases').length, ledgerCount: storage.read('ledgers').length, cloudMode: storage.cloudMode() }) }) },
  login() {
    if (typeof wx.getUserProfile !== 'function') { wx.showToast({ title: '请升级微信后重试', icon: 'none' }); return }
    const requestProfile = () => wx.getUserProfile({ desc: '用于显示装修团队成员信息', success: (res) => { const profile = { name: res.userInfo.nickName || '微信用户', avatarUrl: res.userInfo.avatarUrl || '', role: '项目经理', company: '筑家装饰工程' }; storage.setUser({ ...storage.getUser(), ...profile, loggedIn: true }); storage.cloudUser(profile).then(() => { this.onShow(); wx.showToast({ title: '微信登录成功', icon: 'success' }) }) }, fail: () => wx.showToast({ title: '需要授权后才能登录', icon: 'none' }) })
    if (typeof wx.requirePrivacyAuthorize === 'function') wx.requirePrivacyAuthorize({ success: requestProfile, fail: () => wx.showToast({ title: '请先同意隐私协议', icon: 'none' }) })
    else requestProfile()
  },
  resetDemo() { wx.showModal({ title: '恢复演示数据', content: '将覆盖当前本机和云端演示数据，是否继续？', confirmText: '恢复', confirmColor: '#0f766e', success: (res) => { if (res.confirm) { storage.reset(); storage.cloudReset().then(() => { this.onShow(); wx.showToast({ title: '演示数据已恢复', icon: 'success' }) }) } } }) },
  toggleAbout() { this.setData({ showAbout: !this.data.showAbout }) },
  noop() {}
})
