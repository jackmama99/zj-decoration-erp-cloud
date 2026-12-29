# 微信开发者工具导入说明

导入 `装修ERP小程序` 文件夹后，先把“云开发”环境选择为你的云环境，再上传部署 `cloudfunctions/erp`。项目配置中已经声明 `cloudfunctionRoot`，开发者工具会识别该目录。

如果开发者工具报告云函数依赖未安装，请在云函数目录执行“安装依赖”，确认 `wx-server-sdk` 出现在 `node_modules` 后再上传部署。

如果只想先查看界面，不配置云环境也可以直接编译。页面会使用本机缓存数据，配置云环境并重新编译后会自动执行云端初始化。

首次启用微信登录前，需要在微信公众平台完成隐私协议配置。小程序会先调用隐私授权，再调用 wx.getUserProfile。


如果 CLI 报“不存在此 AppID”，运行 `./set-appid.ps1 -AppId wxxxxxxxxxxxxxxxxx` 写入你的小程序 AppID。
