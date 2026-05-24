import { createClient } from "@/lib/supabase/server"

export async function getGXDashboardData() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  return {
    user: auth.user ?? null,
    runtime: null,
    farm: null,
    body: null,
    narrative: [],
    coach: [],
    immersive: null,
  }
}
