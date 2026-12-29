param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$preflight = Join-Path $root 'cloud-preflight.ps1'
& $preflight -AppId $AppId -EnvId $EnvId
$configPath = Join-Path $root 'project.config.json'
$localConfigPath = Join-Path $root 'utils/config.local.js'
$privateConfigPath = Join-Path $root 'project.private.config.json'
$originalConfig = Get-Content -Raw -Encoding UTF8 $configPath
$privateConfig = @{
  appid = $AppId
  projectname = 'zj-decoration-erp'
}
$privateConfig | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $privateConfigPath
$localConfig = "module.exports = {`n  cloudEnv: '$EnvId',`n  appVersion: '0.2.0'`n}`n"
Set-Content -Encoding UTF8 $localConfigPath $localConfig
try {
  $config = $originalConfig | ConvertFrom-Json
  $config.appid = $AppId
  $config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $configPath
  $programFilesX86 = ${env:ProgramFiles(x86)}
  $cli = Get-ChildItem -Path (Join-Path $programFilesX86 'Tencent') -Filter 'cli.bat' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
  if (-not $cli) { throw 'WeChat DevTools CLI was not found. Install WeChat DevTools first.' }
  $previousErrorAction = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $deployOutput = & $cli cloud functions deploy --project $root --env $EnvId --names erp --remote-npm-install --lang zh 2>&1
  $deployExit = $LASTEXITCODE
  $ErrorActionPreference = $previousErrorAction
  $deployText = ($deployOutput | Out-String)
  $deployOutput | ForEach-Object { Write-Output $_ }
  if ($deployExit -ne 0 -or $deployText -match '\[error\]|invalid appid|appid missing|Base resp abnormal') { throw 'Cloud function deployment failed. Read the CLI error above.' }
  Write-Output 'Cloud function erp deployment submitted.'
  Write-Output 'Real AppID and EnvId stay in ignored local files and are not committed.'
}
finally {
  [System.IO.File]::WriteAllText($configPath, $originalConfig, [System.Text.UTF8Encoding]::new($false))
}
