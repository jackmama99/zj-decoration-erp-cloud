param(
  [Parameter(Mandatory=$true)]
  [string]$AppId
)
$ErrorActionPreference = 'Stop'
$configPath = Join-Path $PSScriptRoot 'project.config.json'
$config = Get-Content -Raw -Encoding UTF8 $configPath | ConvertFrom-Json
$config.appid = $AppId
$config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $configPath
Write-Output "已写入 AppID $AppId"
Write-Output '下一步请在 utils/config.js 填入 cloudEnv，或在开发者工具中选择同一云环境。'
