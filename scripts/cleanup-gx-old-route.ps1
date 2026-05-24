# GX official route cleanup
# Rode na raiz do projeto depois de copiar os arquivos do patch.

if (Test-Path "app\gx\layout.tsx") {
  Remove-Item -Force "app\gx\layout.tsx"
}

if (Test-Path "app\gx\farm") {
  Remove-Item -Recurse -Force "app\gx\farm"
}

if (Test-Path "app\gx\body") {
  Remove-Item -Recurse -Force "app\gx\body"
}

if (Test-Path ".next") {
  Remove-Item -Recurse -Force ".next"
}

Write-Host "GX route cleanup concluído. Rode: npm run build"
