# 云开发部署入口

预检：

```powershell
./cloud-preflight.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

部署登录和同步云函数：

```powershell
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

首次初始化 14 个集合时：

```powershell
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx -IncludeSetup
```

然后在微信开发者工具云函数面板运行 `setup` 一次。看到 14 个集合创建完成后，删除 `cloudfunctions/setup` 云函数，再提交审核。

项目的完整模块和业务测试入口在 `package.json`，运行 `npm test` 可以执行全套静态、权限、云同步、页面、表单和端到端测试。
