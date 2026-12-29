# 云函数命令行部署

在 Windows PowerShell 中运行：

```powershell
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

脚本会先运行 `cloud-preflight.ps1` 检查 AppID、云环境 ID、开发者工具登录状态和部署文件，再在部署期间临时使用真实 AppID，并把云环境 ID 写入被 `.gitignore` 忽略的 `utils/config.local.js`。部署完成后会恢复仓库中的测试 AppID 配置，真实账号信息不会进入公开仓库。
