$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$config = Get-Content -Raw -Encoding UTF8 "$root/app.json" | ConvertFrom-Json
if ($config.pages.Count -ne 7) { throw "页面数量异常" }
$required = @('app.js','app.json','app.wxss','project.config.json','utils/cloud.js','utils/config.js','utils/storage.js','cloudfunctions/erp/index.js','cloudfunctions/erp/seed.js','cloudfunctions/erp/package.json')
foreach ($path in $required) { if (-not (Test-Path "$root/$path")) { throw "缺少文件 $path" } }
$icons = Get-ChildItem -Path "$root/icons" -Filter *.png -ErrorAction SilentlyContinue
if ($icons.Count -ne 10) { throw "导航图标数量异常 $($icons.Count)" }
$js = Get-ChildItem -Path $root -Recurse -Filter *.js
foreach ($file in $js) { node --check $file.FullName | Out-Null; if ($LASTEXITCODE -ne 0) { throw "JS 语法错误 $($file.FullName)" } }
$wxml = Get-ChildItem -Path "$root/pages" -Recurse -Filter *.wxml
foreach ($file in $wxml) { if ((Get-Content -Raw -Encoding UTF8 $file.FullName) -match '\.reduce\(|\.filter\(|\.includes\(') { throw "WXML 不能使用数组方法 $($file.FullName)" } }
Write-Output "ERP_VALIDATE_OK pages=$($config.pages.Count) js=$($js.Count) wxml=$($wxml.Count)"

