# 发布检查记录

## 已完成

- 原生微信小程序入口和 7 个页面配置完整
- 5 个底部导航可用
- 微信云开发初始化和登录上下文接入
- `erp` 云函数支持 bootstrap、upsert、upsertUser、resetDemo
- 云数据库集合和索引说明齐全
- 项目、报价、任务、采购、台账都带 `projectId` 关联字段
- 所有业务写入都保留本地缓存并异步同步云端
- 云函数会写入 `activities` 活动日志
- 新用户默认受邀请限制，客户端不能修改云端角色
- 隐私授权后才读取微信昵称和头像

## 本地验证

- `validate.ps1` 通过
- 13 个 JavaScript 文件通过 Node 语法检查
- 7 个 WXML 文件标签平衡
- 12 个 JSON 文件解析通过
- 页面导航引用检查通过
- 本地 Storage 读写恢复测试通过
- 云函数 Mock bootstrap、upsert、resetDemo 测试通过
- 云函数依赖锁定文件检查通过
- 48 个文件已打入云开发发行包

## 账号级上线条件

微信开发者工具 CLI 已实际尝试打开项目，当前唯一阻断来自 `touristappid` 不是当前账号下的真实 AppID。代码和目录没有出现新的编译错误。把真实 AppID 写入项目后运行 `deploy-cloud.ps1`，再在开发者工具中选择同一个云环境即可继续部署。


## 账号配置实测

- 开发者工具 CLI 已安装并且当前账号处于登录状态
- 使用仓库默认 `touristappid` 查询云环境时返回 `invalid appid`
- 使用占位 AppID 执行部署时返回 `appid missing`
- `cloud-preflight.ps1` 会在格式、环境或登录状态不满足时停止
- `deploy-cloud.ps1` 会捕获 CLI 错误并返回失败码，同时恢复仓库中的测试配置
- 没有真实 AppID 和 EnvId 时，不能替账号创建云环境、创建集合或上传云函数
