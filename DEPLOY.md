# 云函数命令行部署

在 Windows PowerShell 中运行：

```powershell
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

脚本会同步写入 `project.config.json` 的 AppID 和 `utils/config.js` 的云环境 ID，然后调用微信开发者工具 CLI 部署 `cloudfunctions/erp`，并使用云端安装依赖。
