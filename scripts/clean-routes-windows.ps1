# Remove árvore antiga GX e limpa cache do Next

Remove-Item -Recurse -Force app\gx\layout.tsx -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force app\gx\farm -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force app\gx\body -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue

Write-Host "Rotas GX limpas. Rode npm run build."
