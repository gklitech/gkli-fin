import { createClient } from "@/lib/supabase/server";
import { firstDay, lastDay, ymFromDate } from "@/features/contas-pagar/queries";

export type CompetenciaStatus = "aberto" | "em_fechamento" | "fechado" | "reabertura_solicitada";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export function competenciaFromDate(value?: string | null) {
  return ymFromDate(String(value || "").slice(0, 7));
}

export function competenciaDate(ym?: string | null) {
  return `${ymFromDate(ym || undefined)}-01`;
}

export async function getCurrentUserId(supabase: SupabaseClient) {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user?.id || null;
}

export async function getFechamentoStatus(
  supabase: SupabaseClient,
  carteiraId: string | null | undefined,
  competencia: string | null | undefined
): Promise<CompetenciaStatus> {
  if (!carteiraId) return "aberto";
  const ym = ymFromDate(competencia || undefined);
  const competenciaIso = competenciaDate(ym);

  const { data, error } = await supabase
    .from("fechamentos_mensais")
    .select("status")
    .eq("carteira_id", carteiraId)
    .eq("competencia", competenciaIso)
    .maybeSingle();

  if (error) {
    // Compatibilidade com instalações que ainda não rodaram o SQL novo.
    if (String(error.message || "").includes("fechamentos_mensais")) return "aberto";
    throw new Error(error.message);
  }

  if (data?.status) return data.status as CompetenciaStatus;

  const [ano, mes] = ym.split("-").map(Number);
  const legacy = await supabase
    .from("meses_financeiros")
    .select("status")
    .eq("ano", ano)
    .eq("mes", mes)
    .maybeSingle();

  if (legacy.error) return "aberto";
  return legacy.data?.status === "fechado" ? "fechado" : "aberto";
}

export async function assertCompetenciaAberta(
  supabase: SupabaseClient,
  carteiraId: string | null | undefined,
  competencia: string | null | undefined,
  operacao = "alterar lançamentos"
) {
  const status = await getFechamentoStatus(supabase, carteiraId, competencia);
  if (status === "fechado") {
    throw new Error(`Competência fechada. Reabra o mês para ${operacao}.`);
  }
}

export async function assertMovimentacaoEditavel(supabase: SupabaseClient, id: string, operacao = "alterar a movimentação") {
  const { data, error } = await supabase
    .from("movimentacoes")
    .select("id,carteira_id,data")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Movimentação não encontrada.");
  await assertCompetenciaAberta(supabase, data.carteira_id, competenciaFromDate(data.data), operacao);
  return data as any;
}

export async function assertContaPagarEditavel(supabase: SupabaseClient, id: string, operacao = "alterar a conta") {
  const { data, error } = await supabase
    .from("contas_pagar")
    .select("id,carteira_id,competencia,vencimento")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Conta a pagar não encontrada.");
  await assertCompetenciaAberta(supabase, data.carteira_id, competenciaFromDate(data.competencia || data.vencimento), operacao);
  return data as any;
}

export async function registrarAuditoriaFinanceira(
  supabase: SupabaseClient,
  input: {
    carteiraId?: string | null;
    entidade: string;
    entidadeId?: string | null;
    acao: string;
    antes?: unknown;
    depois?: unknown;
  }
) {
  const usuarioId = await getCurrentUserId(supabase);
  const { error } = await supabase.from("auditoria_financeira").insert({
    carteira_id: input.carteiraId || null,
    entidade: input.entidade,
    entidade_id: input.entidadeId || null,
    acao: input.acao,
    antes: input.antes || null,
    depois: input.depois || null,
    usuario_id: usuarioId,
  });

  if (error && !String(error.message || "").includes("auditoria_financeira")) {
    throw new Error(error.message);
  }
}

export function dateRangeFromCompetencia(competencia: string) {
  const ym = ymFromDate(competencia);
  return { inicio: firstDay(ym), fim: lastDay(ym), competencia: ym };
}
