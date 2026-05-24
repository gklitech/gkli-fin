"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { firstDay, lastDay, ymFromDate } from "@/features/contas-pagar/queries";
import { getDashboardContext, validarFechamentoReal } from "@/features/dashboard/queries";
import { competenciaDate, getCurrentUserId, registrarAuditoriaFinanceira } from "@/lib/financeiro/competencia";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

async function ensureMesFinanceiro(ym: string) {
  const supabase = await createClient();
  const [ano, mes] = ym.split("-").map(Number);
  const { data, error } = await supabase.from("meses_financeiros").select("*").eq("ano", ano).eq("mes", mes).maybeSingle();
  if (error) throw new Error(error.message);
  if (data?.id) return data;
  return await ensureOk(supabase.from("meses_financeiros").insert({ ano, mes, status: "aberto", saldo_inicial: 0 }).select("*").single()) as any;
}

async function upsertFechamentoStatus(input: {
  carteiraId: string;
  ym: string;
  status: "aberto" | "em_fechamento" | "fechado" | "reabertura_solicitada";
  patch?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);
  const competencia = competenciaDate(input.ym);
  const payload = {
    carteira_id: input.carteiraId,
    competencia,
    status: input.status,
    atualizado_em: new Date().toISOString(),
    ...input.patch,
  };

  const { data, error } = await supabase
    .from("fechamentos_mensais")
    .upsert(payload, { onConflict: "carteira_id,competencia" })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  await registrarAuditoriaFinanceira(supabase, {
    carteiraId: input.carteiraId,
    entidade: "fechamento_mensal",
    entidadeId: data?.id || null,
    acao: `fechamento_${input.status}`,
    depois: { ...payload, usuario_id: userId },
  });

  return data;
}

function refresh() {
  revalidatePath("/app/fechamento");
  revalidatePath("/app/cockpit");
  revalidatePath("/app/orcamento");
  revalidatePath("/app/pagar");
  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/importacoes");
}

export async function iniciarFechamento(formData: FormData) {
  const ym = ymFromDate(text(formData, "mes"));
  const carteiraId = text(formData, "carteira_id");
  if (!carteiraId || carteiraId === "all") throw new Error("Selecione uma carteira para iniciar o fechamento.");

  const supabase = await createClient();
  const mes = await ensureMesFinanceiro(ym);
  await ensureOk(supabase.from("meses_financeiros").update({ status: "em_fechamento", atualizado_em: new Date().toISOString() }).eq("id", mes.id));
  await upsertFechamentoStatus({ carteiraId, ym, status: "em_fechamento" });
  refresh();
}

export async function fecharMes(formData: FormData) {
  const ym = ymFromDate(text(formData, "mes"));
  const carteiraId = text(formData, "carteira_id");
  const observacoes = text(formData, "observacoes") || null;
  if (!carteiraId || carteiraId === "all") throw new Error("Selecione uma carteira para fechar o mês.");

  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);
  const fechamento = await validarFechamentoReal(ym, carteiraId);
  const { ctx, summary, checklist } = fechamento;
  const saldoInicial = Number(ctx.mesFinanceiro.saldo_inicial || 0);
  const saldoFinal = saldoInicial + summary.entradas - summary.saidas;

  if (checklist.semCategoria > 0) throw new Error("Existem movimentações ou contas sem categoria. Revise antes de fechar.");
  if (checklist.semCentroCusto > 0) throw new Error("Existem movimentações ou contas sem centro de custo. Revise antes de fechar.");
  if (checklist.divergencias > 0) throw new Error("Existem divergências de conciliação. Resolva antes de fechar.");
  if (checklist.comprovantesPendentes > 0) throw new Error("Existem comprovantes pendentes. Revise antes de fechar.");

  const mes = await ensureMesFinanceiro(ym);
  await ensureOk(supabase.from("meses_financeiros").update({
    status: "fechado",
    saldo_final: saldoFinal,
    observacoes,
    data_fechamento: new Date().toISOString(),
    atualizado_em: new Date().toISOString(),
  }).eq("id", mes.id));

  await upsertFechamentoStatus({
    carteiraId,
    ym,
    status: "fechado",
    patch: {
      saldo_inicial: saldoInicial,
      entradas: summary.entradas,
      saidas: summary.saidas,
      saldo_final: saldoFinal,
      total_movimentos: fechamento.movimentacoes.length,
      total_conciliados: fechamento.movimentacoes.filter((m: any) => ["conciliado", "conciliado_divergente"].includes(m.status_conciliacao)).length,
      total_divergencias: checklist.divergencias,
      total_sem_categoria: checklist.semCategoria,
      checklist,
      observacoes,
      fechado_por: userId,
      fechado_em: new Date().toISOString(),
    },
  });

  refresh();
}

export async function solicitarReaberturaMes(formData: FormData) {
  const ym = ymFromDate(text(formData, "mes"));
  const carteiraId = text(formData, "carteira_id");
  const motivo = text(formData, "motivo");
  if (!carteiraId || carteiraId === "all") throw new Error("Selecione uma carteira para solicitar reabertura.");
  if (!motivo) throw new Error("Informe o motivo da reabertura.");

  await upsertFechamentoStatus({
    carteiraId,
    ym,
    status: "reabertura_solicitada",
    patch: { reabertura_motivo: motivo },
  });
  refresh();
}

export async function aprovarReaberturaMes(formData: FormData) {
  const ym = ymFromDate(text(formData, "mes"));
  const carteiraId = text(formData, "carteira_id");
  const motivo = text(formData, "motivo");
  if (!carteiraId || carteiraId === "all") throw new Error("Selecione uma carteira para reabrir.");

  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);
  const mes = await ensureMesFinanceiro(ym);
  await ensureOk(supabase.from("meses_financeiros").update({ status: "aberto", data_fechamento: null, atualizado_em: new Date().toISOString() }).eq("id", mes.id));

  await upsertFechamentoStatus({
    carteiraId,
    ym,
    status: "aberto",
    patch: {
      reaberto_por: userId,
      reaberto_em: new Date().toISOString(),
      reabertura_motivo: motivo || null,
    },
  });
  refresh();
}

export async function registrarAjusteFechamento(formData: FormData) {
  const supabase = await createClient();
  const ym = ymFromDate(text(formData, "mes"));
  const carteiraId = text(formData, "carteira_id");
  const descricao = text(formData, "descricao");
  const motivo = text(formData, "motivo");
  const raw = text(formData, "valor").replace(/R\$/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  const valor = Number(raw);
  if (!carteiraId || carteiraId === "all") throw new Error("Selecione uma carteira para registrar ajuste.");
  if (!descricao || !motivo || !Number.isFinite(valor) || valor === 0) throw new Error("Informe descrição, valor e motivo do ajuste.");

  const { inicio, fim } = { inicio: firstDay(ym), fim: lastDay(ym) };
  const { data: fechamento } = await supabase
    .from("fechamentos_mensais")
    .select("status")
    .eq("carteira_id", carteiraId)
    .eq("competencia", competenciaDate(ym))
    .maybeSingle();

  if (fechamento?.status === "fechado") throw new Error("Competência fechada. Reabra o mês para registrar ajuste.");

  const mes = await ensureMesFinanceiro(ym);
  const inserted = await ensureOk(supabase.from("ajustes_financeiros").insert({ mes_financeiro_id: mes.id, descricao, valor, motivo }).select("*").single()) as any;
  await registrarAuditoriaFinanceira(supabase, {
    carteiraId,
    entidade: "ajuste_financeiro",
    entidadeId: inserted?.id || null,
    acao: "ajuste_registrado",
    depois: { descricao, valor, motivo, inicio, fim },
  });
  refresh();
}
