param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if ($AppId -notmatch '^wx[a-zA-Z0-9]{16}$') {
  throw 'AppID format is invalid. Use the 18-character wx... AppID from the WeChat admin console.'
}
if ($EnvId -match '^cloud1-?x+$' -or [string]::IsNullOrWhiteSpace($EnvId)) {
  throw 'EnvId is still a placeholder. Copy the real CloudBase environment ID.'
}
$programFilesX86 = ${env:ProgramFiles(x86)}
$cli = Get-ChildItem -Path (Join-Path $programFilesX86 'Tencent') -Filter 'cli.bat' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $cli) { throw 'WeChat DevTools CLI was not found. Install WeChat DevTools first.' }
$required = @('app.json','project.config.json','cloudfunctions/erp/index.js','cloudfunctions/erp/package.json','database/collections.json')
foreach ($file in $required) { if (-not (Test-Path (Join-Path $root $file))) { throw "Missing deployment file $file" } }
$collections = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'database/collections.json') | ConvertFrom-Json
if ($collections.collections.Count -lt 7) { throw 'database/collections.json is incomplete' }
Write-Output "Config check passed. Collection template count: $($collections.collections.Count)"
& $cli islogin --lang zh
if ($LASTEXITCODE -ne 0) { throw 'WeChat DevTools is not logged in. Sign in to DevTools and retry.' }
Write-Output 'DevTools login check passed.'
Write-Output 'Next, deploy-cloud.ps1 will deploy the erp cloud function.'
Write-Output 'Create the seven database collections in CloudBase before the first bootstrap.'
