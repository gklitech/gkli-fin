"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assertMovimentacaoEditavel, assertContaPagarEditavel } from "@/lib/financeiro/competencia";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

const TOLERANCIA_ARREDONDAMENTO = 0.05;

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function requiredText(formData: FormData, key: string, message: string) {
  const value = text(formData, key);
  if (!value) throw new Error(message);
  return value;
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

function nowIso() {
  return new Date().toISOString();
}

function sanitizeStatus(status?: string | null) {
  if (!status || status === "conciliado") return "aberto";
  return status;
}

function cents(value: unknown) {
  return Math.round(Math.abs(Number(value || 0)) * 100);
}

function moneyFromCents(value: number) {
  return Number((value / 100).toFixed(2));
}

function diffMoney(left: unknown, right: unknown) {
  return moneyFromCents(cents(left) - cents(right));
}

function isArredondamento(diff: number) {
  return Math.abs(diff) <= TOLERANCIA_ARREDONDAMENTO;
}

function normalizeText(value: unknown) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function safeReturnTo(formData: FormData) {
  const fallback = "/app/conciliacao";
  const raw = text(formData, "return_to") || fallback;
  if (!raw.startsWith("/app/conciliacao")) return fallback;
  return raw;
}

function withFeedback(url: string, status: "ok" | "erro", message: string) {
  const [path, qs = ""] = url.split("?");
  const params = new URLSearchParams(qs);
  params.set("status", status);
  params.set("msg", message);
  return `${path}?${params.toString()}`;
}

function revalidateConciliacao() {
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/pagar");
  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/cockpit");
}

async function getMovimentacao(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("movimentacoes")
    .select("id, carteira_id, descricao, valor, data, status_conciliacao, conta_pagar_id, excluido_em, categoria_id, centro_id")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Movimentação não encontrada.");
  if ((data as any).excluido_em) throw new Error("Essa movimentação está na lixeira e não pode ser conciliada.");
  return data as any;
}

async function getContaPagar(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("contas_pagar")
    .select("id, carteira_id, descricao, fornecedor, valor, status, valor_pago, data_pagamento, movimentacao_id, status_antes_conciliacao, categoria_id, centro_id")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Conta a pagar não encontrada.");
  return data as any;
}

async function registrarAprendizadoConciliacao(
  supabase: SupabaseClient,
  mov: any,
  conta: any,
  scoreConciliacao?: number | null
) {
  try {
    await supabase.from("conciliacao_aprendizados").insert({
      carteira_id: mov.carteira_id || conta.carteira_id || null,
      movimentacao_id: mov.id,
      conta_pagar_id: conta.id,
      movimentacao_descricao: mov.descricao || null,
      movimentacao_normalizada: normalizeText(mov.descricao),
      conta_descricao: conta.descricao || null,
      conta_normalizada: normalizeText(`${conta.fornecedor || ""} ${conta.descricao || ""}`),
      fornecedor: conta.fornecedor || null,
      categoria_id: conta.categoria_id || mov.categoria_id || null,
      centro_id: conta.centro_id || mov.centro_id || null,
      valor_referencia: Math.abs(Number(conta.valor || mov.valor || 0)),
      score_conciliacao: scoreConciliacao || null,
      created_at: nowIso(),
    });
  } catch {
    // O aprendizado é incremental. Se o SQL ainda não foi aplicado, a conciliação continua funcionando.
  }
}

async function aplicarConciliacao(
  supabase: SupabaseClient,
  movimentacaoId: string,
  contaPagarId: string,
  scoreConciliacao?: number | null
) {
  if (!movimentacaoId) throw new Error("Movimentação não informada.");
  if (!contaPagarId) throw new Error("Selecione uma conta a pagar para conciliar.");

  await assertMovimentacaoEditavel(supabase, movimentacaoId, "conciliar movimentações");
  await assertContaPagarEditavel(supabase, contaPagarId, "conciliar contas");

  const mov = await getMovimentacao(supabase, movimentacaoId);
  const conta = await getContaPagar(supabase, contaPagarId);

  if (mov.status_conciliacao === "conciliado" || mov.status_conciliacao === "conciliado_divergente" || mov.conta_pagar_id) {
    throw new Error("Essa movimentação já está conciliada.");
  }

  if (["pago", "conciliado", "cancelado"].includes(String(conta.status))) {
    throw new Error("Essa conta não está aberta para conciliação.");
  }

  if (mov.carteira_id && conta.carteira_id && mov.carteira_id !== conta.carteira_id) {
    throw new Error("Movimentação e conta pertencem a carteiras diferentes.");
  }

  const valorPago = moneyFromCents(cents(mov.valor));
  const diferencaBruta = diffMoney(mov.valor, conta.valor);
  const diferencaAplicada = isArredondamento(diferencaBruta) ? 0 : diferencaBruta;
  const conciliadoEm = nowIso();
  const observacao = isArredondamento(diferencaBruta) && diferencaBruta !== 0
    ? `Diferença de ${diferencaBruta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} tratada como arredondamento.`
    : null;

  await ensureOk(
    supabase
      .from("contas_pagar")
      .update({
        status: "conciliado",
        status_antes_conciliacao: sanitizeStatus(conta.status),
        valor_pago: valorPago,
        data_pagamento: mov.data,
        movimentacao_id: movimentacaoId,
        conciliado_em: conciliadoEm,
        diferenca_conciliacao: diferencaAplicada,
      })
      .eq("id", contaPagarId)
  );

  await ensureOk(
    supabase
      .from("movimentacoes")
      .update({
        conta_pagar_id: contaPagarId,
        valor_conciliado: valorPago,
        status_conciliacao: diferencaAplicada === 0 ? "conciliado" : "conciliado_divergente",
        conciliado_em: conciliadoEm,
        divergencia_conciliacao: diferencaAplicada,
        observacao_conciliacao: observacao,
      })
      .eq("id", movimentacaoId)
  );

  await registrarAprendizadoConciliacao(supabase, mov, conta, scoreConciliacao);
}

export async function conciliarMovimentacaoContaPagar(formData: FormData) {
  const returnTo = safeReturnTo(formData);

  try {
    const supabase = await createClient();
    await aplicarConciliacao(
      supabase,
      requiredText(formData, "movimentacao_id", "Movimentação não informada."),
      requiredText(formData, "conta_pagar_id", "Selecione uma conta a pagar para conciliar."),
      Number(text(formData, "score_conciliacao") || 0) || null
    );
    revalidateConciliacao();
  } catch (error) {
    redirect(withFeedback(returnTo, "erro", error instanceof Error ? error.message : "Não foi possível conciliar."));
  }

  redirect(withFeedback(returnTo, "ok", "Conciliação aplicada com sucesso."));
}

export async function marcarMovimentacaoDivergente(formData: FormData) {
  const returnTo = safeReturnTo(formData);

  try {
    const supabase = await createClient();
    const movimentacaoId = requiredText(formData, "movimentacao_id", "Movimentação não informada.");
    const motivo = text(formData, "motivo") || "Divergência apontada na conciliação.";
    await assertMovimentacaoEditavel(supabase, movimentacaoId, "marcar divergência");

    await ensureOk(
      supabase
        .from("movimentacoes")
        .update({
          status_conciliacao: "divergente",
          observacao_conciliacao: motivo,
        })
        .eq("id", movimentacaoId)
        .is("excluido_em", null)
    );

    revalidateConciliacao();
  } catch (error) {
    redirect(withFeedback(returnTo, "erro", error instanceof Error ? error.message : "Não foi possível marcar divergência."));
  }

  redirect(withFeedback(returnTo, "ok", "Movimentação marcada como divergente."));
}

export async function desconsiderarMovimentacaoConciliacao(formData: FormData) {
  const returnTo = safeReturnTo(formData);

  try {
    const supabase = await createClient();
    const movimentacaoId = requiredText(formData, "movimentacao_id", "Movimentação não informada.");
    const motivo = text(formData, "motivo") || "Desconsiderada manualmente na conciliação.";
    await assertMovimentacaoEditavel(supabase, movimentacaoId, "desconsiderar conciliação");

    await ensureOk(
      supabase
        .from("movimentacoes")
        .update({
          status_conciliacao: "desconsiderado",
          observacao_conciliacao: motivo,
        })
        .eq("id", movimentacaoId)
        .is("excluido_em", null)
    );

    revalidateConciliacao();
  } catch (error) {
    redirect(withFeedback(returnTo, "erro", error instanceof Error ? error.message : "Não foi possível desconsiderar."));
  }

  redirect(withFeedback(returnTo, "ok", "Movimentação desconsiderada da conciliação."));
}

export async function desfazerConciliacao(formData: FormData) {
  const returnTo = safeReturnTo(formData);

  try {
    const supabase = await createClient();
    const movimentacaoId = requiredText(formData, "movimentacao_id", "Movimentação não informada.");
    await assertMovimentacaoEditavel(supabase, movimentacaoId, "desfazer conciliação");

    const mov = await getMovimentacao(supabase, movimentacaoId);
    const contaPagarId = mov.conta_pagar_id;

    if (contaPagarId) {
      await assertContaPagarEditavel(supabase, contaPagarId, "desfazer conciliação");
      const conta = await getContaPagar(supabase, contaPagarId);
      await ensureOk(
        supabase
          .from("contas_pagar")
          .update({
            status: sanitizeStatus(conta.status_antes_conciliacao || "aberto"),
            status_antes_conciliacao: null,
            valor_pago: null,
            data_pagamento: null,
            movimentacao_id: null,
            conciliado_em: null,
            diferenca_conciliacao: null,
          })
          .eq("id", contaPagarId)
      );
    }

    await ensureOk(
      supabase
        .from("movimentacoes")
        .update({
          conta_pagar_id: null,
          valor_conciliado: null,
          status_conciliacao: "nao_conciliado",
          conciliado_em: null,
          divergencia_conciliacao: null,
          observacao_conciliacao: null,
        })
        .eq("id", movimentacaoId)
    );

    revalidateConciliacao();
  } catch (error) {
    redirect(withFeedback(returnTo, "erro", error instanceof Error ? error.message : "Não foi possível desfazer."));
  }

  redirect(withFeedback(returnTo, "ok", "Conciliação desfeita."));
}
