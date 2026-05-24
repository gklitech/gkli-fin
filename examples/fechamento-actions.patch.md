# Patch de integração — Fechamento mensal

Arquivo provável:

```txt
features/fechamento/actions.ts
```

ou onde estiver a action de fechamento mensal.

## 1. Adicionar import

```ts
import { emitGXEvent } from '@/features/gx'
```

## 2. Após fechamento mensal concluído

```ts
await emitGXEvent({
  supabase,
  userId: user.id,
  carteiraId,
  eventType: 'mes_fechado',
  referenceId: fechamentoId ?? null,
  payload: {
    competencia,
    origem: 'fechamento_mensal',
  },
})
```

## Regra

Emitir somente quando o fechamento for salvo/concluído.
Se o fechamento for reaberto ou apenas simulado, não emitir.
