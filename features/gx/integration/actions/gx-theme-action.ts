"use server"

import { createClient } from "@/lib/supabase/server"

export async function updateGXTheme(theme: string) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  if (!auth.user?.id) {
    throw new Error("Usuário não autenticado.")
  }

  const { error } = await supabase
    .schema("gx")
    .from("theme_preferences")
    .upsert({
      user_id: auth.user.id,
      active_theme: theme,
    })

  if (error) {
    throw new Error(error.message)
  }

  return true
}
