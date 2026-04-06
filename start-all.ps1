$root = $PSScriptRoot
$nodePath = "C:\Program Files\nodejs"
$env:PATH = "$nodePath;$env:PATH"

Write-Host ""
Write-Host "  Dashboard ClickUp - Guia-se Maringa" -ForegroundColor Cyan
Write-Host "  =====================================" -ForegroundColor Cyan
Write-Host ""

# Verifica .env
$envFile = "$root\backend\.env"
if (-not (Test-Path $envFile)) {
    Write-Host "  [ATENCAO] Arquivo .env nao encontrado em backend/.env" -ForegroundColor Yellow
    exit 1
}

# Inicia backend
Write-Host "  Iniciando backend (porta 3002)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PATH='$nodePath;' + `$env:PATH; cd '$root\backend'; npx ts-node src/index.ts" -WindowStyle Normal

Start-Sleep -Seconds 3

# Inicia frontend
Write-Host "  Iniciando frontend (porta 5174)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PATH='$nodePath;' + `$env:PATH; cd '$root\frontend'; npx vite --port 5174" -WindowStyle Normal

Start-Sleep -Seconds 4

Write-Host ""
Write-Host "  Pronto!" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5174" -ForegroundColor White
Write-Host ""

Start-Process "http://localhost:5174"
