# Remove arquivos locais que não devem ir para a versão produtiva
$ErrorActionPreference = "SilentlyContinue"
Remove-Item ".env.local" -Force
Remove-Item "tsconfig.tsbuildinfo" -Force
Remove-Item -Recurse -Force ".next"
Write-Host "Sanitização concluída: .env.local, tsconfig.tsbuildinfo e .next removidos quando existentes."
