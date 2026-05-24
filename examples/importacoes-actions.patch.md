# Patch de integração — Importações / Categorização

Arquivo provável:

```txt
features/importacoes/actions.ts
```

## 1. Adicionar import

```ts
import { emitGXEvent } from '@/features/gx'
```

## 2. Após criar/confirmar movimentação categorizada

Procure o ponto em que a movimentação foi salva com sucesso, normalmente depois de um `.insert(...)`, `.upsert(...)` ou confirmação do item importado.

Exemplo de encaixe:

```ts
await emitGXEvent({
  supabase,
  userId: user.id,
  carteiraId,
  eventType: 'movimentacao_categorizada',
  referenceId: movimentacaoId,
  payload: {
    origem: 'importacao_extrato',
    categoria_id: categoriaId,
    centro_custo_id: centroCustoId,
  },
})
```

## Regra

Emitir apenas quando a classificação/categorização foi realmente gravada.
Não emitir no preview.
Não emitir quando o item continuar pendente.
