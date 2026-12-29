# 云数据库初始化说明

## 可自动完成的部分

云函数 `erp` 的 `bootstrap` 会在第一次进入小程序时：

- 建立当前微信用户上下文
- 读取工作区业务集合
- 如果项目集合为空，写入 `seed.js` 中的演示数据
- 返回项目、报价、任务、采购和台账

## 需要在云开发控制台完成的部分

微信云开发 CLI 当前没有提供创建数据库集合的命令，所以首次部署仍需在云开发控制台创建以下集合：

```text
users
projects
quotes
tasks
purchases
ledgers
activities
```

建议权限全部设置为“仅云函数可读写”。

## 自动化顺序

```powershell
./cloud-preflight.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

然后在开发者工具中编译，进入工作台触发 `bootstrap`。如果集合缺失，云函数会返回错误，错误原因会保留在云函数日志中，不会把失败伪装成本地成功。

## 常见报错

### `invalid appid` 或 `不存在此 AppID`

`project.config.json` 里的 `touristappid` 只用于离线演示。先使用真实 AppID 执行 `cloud-preflight.ps1`，再执行部署脚本。

### 云环境列表为空

检查当前微信开发者工具登录账号是否拥有该 AppID，并确认 EnvId 属于同一个小程序云环境。

### `collection not found`

在云开发控制台创建上面的 7 个集合，再重新进入小程序。集合创建后，`bootstrap` 会自动填充演示数据。
