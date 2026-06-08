# zip_project.ps1
# Projeyi node_modules ve dist klasörleri hariç olacak şekilde tertemiz zip dosyası yapar.

$source = $PSScriptRoot
$destination = Join-Path $source "sistem_analiz_oyunu.zip"
$tempDir = Join-Path $source "zip_temp"

Write-Host "Geçici klasör hazırlanıyor..."
if (Test-Path $tempDir) { Remove-Item -Recurse -Force $tempDir }
New-Item -ItemType Directory -Force -Path $tempDir | Out-Null

Write-Host "Kök dosyalar kopyalanıyor..."
Get-ChildItem -Path $source -File | Copy-Item -Destination $tempDir

Write-Host "Klasörler kopyalanıyor (node_modules hariç)..."
Get-ChildItem -Path $source -Directory | Where-Object { $_.Name -notmatch 'node_modules|zip_temp|.git' } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination $tempDir -Recurse -Force
}

Write-Host "Alt modüllerdeki gereksiz dosyalar temizleniyor..."
$webviewNodeModules = Join-Path $tempDir "webview-ui\node_modules"
if (Test-Path $webviewNodeModules) { Remove-Item -Recurse -Force $webviewNodeModules }

$webviewDist = Join-Path $tempDir "webview-ui\dist"
if (Test-Path $webviewDist) { Remove-Item -Recurse -Force $webviewDist }

Write-Host "Temiz Zip dosyası sıkıştırılıyor..."
if (Test-Path $destination) { Remove-Item -Force $destination }
Compress-Archive -Path "$tempDir\*" -DestinationPath $destination -Force

Write-Host "Geçici dosyalar temizleniyor..."
Remove-Item -Recurse -Force $tempDir

Write-Host "Tebrikler! Proje başarıyla sıkıştırıldı: sistem_analiz_oyunu.zip"
