# GKLI-Fin GX — Correção de menu e rota oficial

## Objetivo

Consolidar a rota oficial do GX em:

```txt
/app/gx
```

e deixar a rota antiga:

```txt
/gx
```

apenas como redirect fino.

## Arquivos alterados

### `components/app-shell.tsx`

Alterado para:

- menu apontar para `/app/gx`;
- botão flutuante GX apontar para `/app/gx`;
- detecção de rota ativa considerar `/app/gx`;
- query `carteira` preservar em `/app/gx?carteira=...`.

### `app/gx/page.tsx`

Substituído por redirect:

```tsx
import { redirect } from "next/navigation"

export default function GXRedirectPage() {
  redirect("/app/gx")
}
```

## Arquivos que devem ser removidos

Remover da árvore antiga:

```txt
app/gx/layout.tsx
app/gx/farm
app/gx/body
```

Isso evita o erro de `LayoutRoutes` no build.

## Script incluído

Execute na raiz do projeto:

```powershell
.\scripts\cleanup-gx-legacy-routes.ps1
```

Depois rode:

```powershell
npm run build
```

## Estrutura final esperada

```txt
app/app/gx/page.tsx
app/app/gx/farm/page.tsx
app/app/gx/body/page.tsx
app/gx/page.tsx        # apenas redirect
```

Não deve existir:

```txt
app/gx/layout.tsx
app/gx/farm
app/gx/body
```
