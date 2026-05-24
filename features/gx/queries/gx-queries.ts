import { createClient } from "@/lib/supabase/server";
import type { GxEventoRecente, GxResumoUsuario } from "../types/gx";

export async function getGxResumoUsuario(usuarioId: string): Promise<GxResumoUsuario | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema("gx")
    .from("v_resumo_usuario")
    .select("*")
    .eq("usuario_id", usuarioId)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao carregar resumo GX: ${error.message}`);
  }

  return data as GxResumoUsuario | null;
}

export async function listGxEventosRecentes(usuarioId: string, limit = 10): Promise<GxEventoRecente[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema("gx")
    .from("v_eventos_recentes")
    .select("*")
    .eq("usuario_id", usuarioId)
    .limit(limit);

  if (error) {
    throw new Error(`Erro ao listar eventos GX: ${error.message}`);
  }

  return (data ?? []) as GxEventoRecente[];
}
