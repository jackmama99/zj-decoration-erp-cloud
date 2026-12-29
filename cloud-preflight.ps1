param(
  [Parameter(Mandatory=$true)]
  [string]$AppId,
  [Parameter(Mandatory=$true)]
  [string]$EnvId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cli = Get-ChildItem -Path (Join-Path ${env:ProgramFiles(x86)} 'Tencent') -Filter 'cli.bat' -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $cli) { throw 'WeChat DevTools CLI was not found.' }
if ($AppId -notmatch '^wx[a-zA-Z0-9]{16}$') { throw 'AppID format is invalid.' }
if ([string]::IsNullOrWhiteSpace($EnvId) -or $EnvId -match '^cloud1-?x+$') { throw 'EnvId is still a placeholder.' }
$required = @('app.json','project.config.json','config.js','cloudfunctions/login/index.js','cloudfunctions/sync/index.js','cloudfunctions/setup/index.js','tools/test-flow.js')
foreach ($file in $required) { if (-not (Test-Path (Join-Path $root $file))) { throw "Missing file $file" } }
Write-Output 'Config and ERP test entry checks passed.'
& $cli islogin --lang zh
if ($LASTEXITCODE -ne 0) { throw 'WeChat DevTools is not logged in.' }
Write-Output 'DevTools login check passed.'
Write-Output 'This project initializes 14 collections through cloudfunctions/setup.'
