param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId,
  [switch]$IncludeSetup
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cli = Get-ChildItem -Path (Join-Path ${env:ProgramFiles(x86)} 'Tencent') -Filter 'cli.bat' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $cli) { throw 'WeChat DevTools CLI was not found. Install WeChat DevTools first.' }
if ($AppId -notmatch '^wx[a-zA-Z0-9]{16}$') { throw 'AppID format is invalid.' }
if ([string]::IsNullOrWhiteSpace($EnvId) -or $EnvId -match '^cloud1-?x+$') { throw 'EnvId is still a placeholder.' }
$configPath = Join-Path $root 'project.config.json'
$localPath = Join-Path $root 'config.local.js'
$originalConfig = Get-Content -Raw -Encoding UTF8 $configPath
$originalLocal = if (Test-Path $localPath) { Get-Content -Raw -Encoding UTF8 $localPath } else { $null }
try {
  $config = $originalConfig | ConvertFrom-Json
  $config.appid = $AppId
  $config | ConvertTo-Json -Depth 20 | Set-Content -Encoding UTF8 $configPath
  $local = "module.exports = { cloudEnv: '$EnvId', useCloud: true, demoMode: false };`n"
  Set-Content -Encoding UTF8 $localPath $local
  $names = @('login','sync')
  if ($IncludeSetup) { $names += 'setup' }
  & $cli cloud functions deploy --project $root --env $EnvId --names $names --remote-npm-install --lang zh
  if ($LASTEXITCODE -ne 0) { throw 'Cloud function deployment failed.' }
  Write-Output "Cloud functions deployed: $($names -join ', ')"
  if ($IncludeSetup) { Write-Output 'Open the DevTools cloud function panel and invoke setup once, then delete setup before review.' }
} finally {
  [System.IO.File]::WriteAllText($configPath, $originalConfig, [System.Text.UTF8Encoding]::new($false))
  if ($null -eq $originalLocal) { Remove-Item -LiteralPath $localPath -Force -ErrorAction SilentlyContinue } else { [System.IO.File]::WriteAllText($localPath, $originalLocal, [System.Text.UTF8Encoding]::new($false)) }
}
