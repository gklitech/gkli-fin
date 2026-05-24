#!/usr/bin/env bash
set -e
rm -f .env.local tsconfig.tsbuildinfo
rm -rf .next
echo "Sanitização concluída: .env.local, tsconfig.tsbuildinfo e .next removidos quando existentes."
