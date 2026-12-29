param([Parameter(Mandatory=$true)][string]$AppId)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $MyInvocation.MyCommand.Path
$path=Join-Path $root 'project.private.config.json'
@{ appid=$AppId; projectname='gongdi-xiaozhanggui' } | ConvertTo-Json | Set-Content -Encoding UTF8 $path
Write-Output 'Saved ignored project.private.config.json. The real AppID stays local.'
