# 云函数部署说明

## 云函数名称

`erp`

## 运行时变量

在微信云开发控制台的云函数配置中设置：

- `WORKSPACE_ID`，默认值为 `workspace-demo`
- `COMPANY_NAME`，默认值为 `筑家装饰工程`
- `ALLOW_NEW_USERS`，生产环境建议为 `false`

## 入口动作

客户端通过 `wx.cloud.callFunction({ name: 'erp', data: { action } })` 调用。

- `bootstrap`，建立用户上下文并返回业务集合
- `upsert`，校验后新增或更新项目、报价、任务、采购和台账
- `upsertUser`，保存用户昵称和头像
- `resetDemo`，恢复当前工作区演示数据

## 部署命令

```powershell
./deploy-cloud.ps1 -AppId wxxxxxxxxxxxxxxxxx -EnvId cloud1-xxxxxxxx
```

脚本使用微信开发者工具 CLI 的 `--remote-npm-install`，云函数依赖会在云端安装。
