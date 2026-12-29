param(
  [Parameter(Mandatory=$true)]
  [string]$AppId
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$privatePath = Join-Path $root 'project.private.config.json'
$config = @{ appid = $AppId; projectname = '装修ERP' }
$config | ConvertTo-Json -Depth 10 | Set-Content -Encoding UTF8 $privatePath
Write-Output 'Saved project.private.config.json. The real AppID is ignored by Git.'
