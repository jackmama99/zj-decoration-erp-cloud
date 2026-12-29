const storage = require('./utils/storage')
const cloud = require('./utils/cloud')

App({
  globalData: {
    userInfo: null,
    companyName: '筑家装饰工程',
    cloudMode: false,
    ready: Promise.resolve()
  },
  onLaunch() {
    storage.ensureSeed()
    cloud.init()
    this.globalData.ready = storage.hydrate().then((result) => {
      this.globalData.cloudMode = Boolean(result && result.cloud)
      this.globalData.userInfo = storage.getUser()
      return result
    })
  },
  getProjects() { return storage.read('projects') },
  getPurchases() { return storage.read('purchases') },
  getLedgers() { return storage.read('ledgers') },
  getQuotes() { return storage.read('quotes') },
  getTasks() { return storage.read('tasks') },
  resetDemoData() {
    storage.reset()
    return storage.cloudReset()
  }
})
