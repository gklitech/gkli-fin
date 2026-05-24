# GKLI-Fin GX — Clean Install
# Execute na raiz do projeto

Write-Host "Limpando caches..."
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue

Write-Host "Instalando dependências..."
npm install

Write-Host "Rodando build..."
npm run build
