# Patch de integração — Conciliação

Arquivo provável:

```txt
features/conciliacao/actions.ts
```

## 1. Adicionar import

```ts
import { emitGXEvent } from '@/features/gx'
```

## 2. Após conciliação concluída

Depois que a movimentação e a conta forem vinculadas/baixadas com sucesso:

```ts
await emitGXEvent({
  supabase,
  userId: user.id,
  carteiraId,
  eventType: 'conciliacao_realizada',
  referenceId: movimentacaoId,
  payload: {
    origem: 'conciliacao_manual',
    conta_pagar_id: contaPagarId,
    movimentacao_id: movimentacaoId,
  },
})
```

## Regra

Emitir apenas depois da conciliação efetiva.
Não emitir se faltar movimentação, conta a pagar ou se a validação falhar.
