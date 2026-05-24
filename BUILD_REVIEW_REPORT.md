# GKLI-Fin GX — Revisão e Patch de Build

## Correções aplicadas

1. Removida duplicidade interna:
   - `lib/gkli-fin/`

2. Removido arquivo residual de exemplo:
   - `backend/integracao-exemplo.ts`

3. Removidas consultas antigas P3 para tabelas inexistentes:
   - `public.gx_p3_timeline`
   - `public.gx_p3_emotional_state`

4. `features/gx/queries.ts` agora usa as estruturas novas do schema `gx`:
   - `gx.v_experience_cockpit`
   - `gx.experience_timeline`

5. Confirmada rota oficial:
   - `app/app/gx`

6. Confirmado que não existe mais árvore antiga:
   - `app/gx`

## Simulação realizada

O build Next completo não pôde ser concluído no sandbox porque o Next tentou baixar o pacote SWC Linux durante o `next build`.

Foi executado com sucesso:

```bash
tsc --noEmit --pretty false --incremental false
```

Resultado:

```txt
sem erros de TypeScript
```

## Próximo teste local

No Windows, rode:

```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm install
npm run build
```

