'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { GXThemeKey } from './types'

const VALID_THEMES: GXThemeKey[] = ['classic', 'farm', 'body']

type UpdateGXThemeInput = {
  userId: string
  carteiraId?: string | null
  themeKey: GXThemeKey
}

export async function updateGXTheme(input: UpdateGXThemeInput) {
  if (!VALID_THEMES.includes(input.themeKey)) {
    throw new Error('Tema GX inválido.')
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('gx_profiles')
    .upsert(
      {
        user_id: input.userId,
        carteira_id: input.carteiraId ?? null,
        theme_key: input.themeKey,
        modo: input.themeKey === 'classic' ? 'gx_light' : 'gx_theme',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,carteira_id' }
    )

  if (error) {
    console.error('Erro ao atualizar tema GX:', error)
    throw new Error('Não foi possível atualizar o tema GX.')
  }

  revalidatePath('/app/gx')
}
