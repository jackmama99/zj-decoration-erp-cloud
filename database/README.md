# 云开发部署清单

本项目的页面通过 `utils/cloud.js` 调用 `cloudfunctions/erp`，云函数负责所有数据库读写。客户端不直接操作数据库，生产环境建议把以下集合的客户端权限都设置成“仅云函数可读写”。

## 需要建立的集合

- `users`
- `projects`
- `quotes`
- `tasks`
- `purchases`
- `ledgers`
- `activities`

云函数第一次执行 `bootstrap` 时会自动写入演示数据。正式上线前可以在 `cloudfunctions/erp/seed.js` 删除演示数据并替换成真实初始化策略。

## 部署步骤

1. 在微信开发者工具中打开本项目。
2. 在“云开发”面板创建云环境，记录环境 ID。
3. 选择 `cloudfunctions/erp`，安装云函数依赖并上传部署。
4. 在云开发数据库中建立上面的集合。
5. 将 `users`、业务集合和 `activities` 的权限设置为仅云函数可读写。
6. 在开发者工具中编译，首次进入工作台会自动触发微信身份上下文并执行 `bootstrap`。
7. 在“我的”页面点击微信登录按钮，同意用户信息授权后会保存昵称、头像和角色信息。

## 数据模型约定

每条业务记录都有 `id`、`projectId`、`project`、`workspaceId`、`_openid` 和 `updatedAt` 字段。页面展示使用 `project` 作为可读名称，业务关联使用 `projectId`。状态变化与新建记录会写入 `activities`。

## 上线前必须替换的配置

- 小程序 AppID
- 微信开发者工具中的云环境
- `project.config.json` 中的项目名称
- `cloudfunctions/erp` 的 `WORKSPACE_ID` 环境变量，或改造为从用户的组织关系表获取
- `seed.js` 中的演示数据
- 真实角色权限和管理员账号
- 隐私协议、用户信息授权文案和数据保留策略

`wx.cloud.init` 没有写死环境 ID。开发者工具选中云环境后会使用当前环境，未配置云环境时页面会自动回退到本机 Storage，便于先看界面和修页面。


微信登录使用云函数上下文获取 openid，用户昵称和头像只在用户主动点击登录并同意隐私授权后写入 users 集合。


## 团队成员安全

云函数默认允许第一个微信用户建立工作区，后续新用户需要预先写入 `users` 集合，避免公开小程序用户直接读到公司数据。团队 onboarding 期间可以临时设置云函数环境变量 `ALLOW_NEW_USERS=true`，完成成员初始化后再关闭。角色字段只信任云端已有记录，客户端不能自行把自己升级为老板或财务。
