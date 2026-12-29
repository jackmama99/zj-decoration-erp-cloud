param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$configPath = Join-Path $root 'project.config.json'
$localConfigPath = Join-Path $root 'utils/config.local.js'
$privateConfigPath = Join-Path $root 'project.private.config.json'
$originalConfig = Get-Content -Raw -Encoding UTF8 $configPath
$privateConfig = @{
  appid = $AppId
  projectname = '装修ERP小程序'
}
$privateConfig | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $privateConfigPath
@"
module.exports = {
  cloudEnv: '$EnvId',
  appVersion: '0.2.0'
}
"@ | Set-Content -Encoding UTF8 $localConfigPath
try {
  $config = $originalConfig | ConvertFrom-Json
  $config.appid = $AppId
  $config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $configPath
  $cli = 'C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat'
  if (-not (Test-Path $cli)) { throw '未找到微信开发者工具 CLI' }
  & $cli cloud functions deploy --project $root --env $EnvId --names erp --remote-npm-install --lang zh
  if ($LASTEXITCODE -ne 0) { throw '云函数部署失败' }
  Write-Output '云函数 erp 已提交部署'
  Write-Output '真实 AppID 和云环境 ID 已写入本地忽略文件，没有写入公开仓库。'
}
finally {
  Set-Content -Encoding UTF8 $configPath $originalConfig
}
