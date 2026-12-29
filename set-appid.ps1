param(
  [Parameter(Mandatory=$true)]
  [string]$AppId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$privatePath = Join-Path $root 'project.private.config.json'
$config = @{ appid = $AppId; projectname = '装修ERP小程序' }
$config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $privatePath
Write-Output '已写入被 .gitignore 忽略的 project.private.config.json'
Write-Output '真实 AppID 不会写入公开仓库，云环境 ID 请写入 utils/config.local.js 或使用 deploy-cloud.ps1。'
