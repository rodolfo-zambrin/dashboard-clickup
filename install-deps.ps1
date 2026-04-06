$root = $PSScriptRoot

Write-Host ""
Write-Host "  Instalando dependencias..." -ForegroundColor Cyan
Write-Host ""

Write-Host "  [1/2] Backend..." -ForegroundColor White
Set-Location "$root\backend"
npm install

Write-Host ""
Write-Host "  [2/2] Frontend..." -ForegroundColor White
Set-Location "$root\frontend"
npm install

Write-Host ""
Write-Host "  Instalacao concluida!" -ForegroundColor Green
Write-Host ""
Write-Host "  Proximo passo:" -ForegroundColor Yellow
Write-Host "  1. Copie backend/.env.example para backend/.env" -ForegroundColor White
Write-Host "  2. Adicione seu CLICKUP_TOKEN no backend/.env" -ForegroundColor White
Write-Host "  3. Execute start-all.ps1 para iniciar o dashboard" -ForegroundColor White
Write-Host ""
