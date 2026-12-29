param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$configPath = Join-Path $root 'project.config.json'
$config = Get-Content -Raw -Encoding UTF8 $configPath | ConvertFrom-Json
$config.appid = $AppId
$config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $configPath
$configPath2 = Join-Path $root 'utils/config.js'
$content = Get-Content -Raw -Encoding UTF8 $configPath2
$content = [regex]::Replace($content, "cloudEnv:\s*''", "cloudEnv: '$EnvId'")
Set-Content -Encoding UTF8 $configPath2 $content
$cli = 'C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat'
if (-not (Test-Path $cli)) { throw '未找到微信开发者工具 CLI' }
& $cli cloud functions deploy --project $root --env $EnvId --names erp --remote-npm-install --lang zh
if ($LASTEXITCODE -ne 0) { throw '云函数部署失败' }
Write-Output '云函数 erp 已提交部署'
