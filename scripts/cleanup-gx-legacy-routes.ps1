# GKLI-Fin GX — limpeza de rotas legadas
# Execute na raiz do projeto.

Write-Host "Removendo rotas legadas GX que conflitam com /app/gx..." -ForegroundColor Cyan

if (Test-Path "app\gx\layout.tsx") {
  Remove-Item -Force "app\gx\layout.tsx"
  Write-Host "Removido app\gx\layout.tsx"
}

if (Test-Path "app\gx\farm") {
  Remove-Item -Recurse -Force "app\gx\farm"
  Write-Host "Removido app\gx\farm"
}

if (Test-Path "app\gx\body") {
  Remove-Item -Recurse -Force "app\gx\body"
  Write-Host "Removido app\gx\body"
}

if (Test-Path ".next") {
  Remove-Item -Recurse -Force ".next"
  Write-Host "Removido .next"
}

if (Test-Path "node_modules\.cache") {
  Remove-Item -Recurse -Force "node_modules\.cache"
  Write-Host "Removido node_modules\.cache"
}

Write-Host "Limpeza concluída. Rode: npm run build" -ForegroundColor Green
