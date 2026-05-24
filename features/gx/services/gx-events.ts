import type { SupabaseClient } from "@supabase/supabase-js";
import type { RegistrarGxEventoInput } from "../types/gx";

export async function registrarGxEvento(
  supabase: SupabaseClient,
  input: RegistrarGxEventoInput
): Promise<string> {
  const { data, error } = await supabase.rpc("registrar_evento", {
    p_usuario_id: input.usuarioId,
    p_tipo_evento: input.tipoEvento,
    p_origem: input.origem ?? "fin",
    p_pontos: input.pontos ?? null,
    p_carteira_id: input.carteiraId ?? null,
    p_referencia_tipo: input.referenciaTipo ?? null,
    p_referencia_id: input.referenciaId ?? null,
    p_idempotency_key: input.idempotencyKey ?? null,
    p_metadados: input.metadados ?? {},
    p_ocorrido_em: input.ocorridoEm ?? null,
  });

  if (error) {
    throw new Error(`Erro ao registrar evento GX: ${error.message}`);
  }

  return data as string;
}
