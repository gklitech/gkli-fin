"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { firstDay, ymFromDate } from "@/features/contas-pagar/queries";
import { assertCompetenciaAberta } from "@/lib/financeiro/competencia";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullable(formData: FormData, key: string) {
  const value = text(formData, key);
  return value || null;
}

function money(formData: FormData, key: string) {
  const raw = text(formData, key).replace(/R\$/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

async function ensureOrcamento(carteira_id: string, ym: string) {
  const supabase = await createClient();
  const [ano, mes] = ym.split("-").map(Number);
  const { data, error } = await supabase
    .from("orcamentos")
    .select("id")
    .eq("carteira_id", carteira_id)
    .eq("ano", ano)
    .eq("mes", mes)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (data?.id) return data.id;

  const inserted = await ensureOk(supabase.from("orcamentos").insert({ carteira_id, ano, mes }).select("id").single());
  return (inserted as any).id as string;
}

export async function criarItemOrcamento(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const ym = ymFromDate(text(formData, "mes"));
  const valor_previsto = money(formData, "valor_previsto");
  const tipo = text(formData, "tipo") || "despesa";

  if (!carteira_id || !valor_previsto) throw new Error("Informe carteira e valor previsto.");
  await assertCompetenciaAberta(supabase, carteira_id, ym, "alterar orçamento");

  const orcamento_id = await ensureOrcamento(carteira_id, ym);
  await ensureOk(supabase.from("orcamento_itens").insert({
    orcamento_id,
    categoria_id: nullable(formData, "categoria_id"),
    centro_id: nullable(formData, "centro_id"),
    tipo,
    valor_previsto,
  }));

  revalidatePath("/app/orcamento");
  revalidatePath("/app/cockpit");
}

export async function criarOrcamentoFinanceiro(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const ym = ymFromDate(text(formData, "mes"));
  const [ano, mes] = ym.split("-").map(Number);
  const valor_previsto = money(formData, "valor_previsto");

  if (!carteira_id || !valor_previsto) throw new Error("Informe carteira e valor previsto.");
  await assertCompetenciaAberta(supabase, carteira_id, ym, "alterar previsão orçamentária");

  await ensureOk(supabase.from("orcamentos_financeiros").insert({
    carteira_id,
    ano,
    mes,
    categoria_id: nullable(formData, "categoria_financeira_id"),
    centro_custo_id: nullable(formData, "centro_id"),
    valor_previsto,
  }));

  revalidatePath("/app/orcamento");
  revalidatePath("/app/cockpit");
}

export async function gerarContasPagarDaPrevisao(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const ym = ymFromDate(text(formData, "mes"));
  const vencimento = text(formData, "vencimento") || `${ym}-10`;
  if (!carteira_id) throw new Error("Selecione uma carteira.");
  await assertCompetenciaAberta(supabase, carteira_id, ym, "gerar contas da previsão");

  const [ano, mes] = ym.split("-").map(Number);
  const { data: orcamento } = await supabase.from("orcamentos").select("id").eq("carteira_id", carteira_id).eq("ano", ano).eq("mes", mes).maybeSingle();

  let itens: any[] = [];
  if (orcamento?.id) {
    const res = await supabase.from("orcamento_itens").select("*, categorias(nome), centros_custo(nome)").eq("orcamento_id", orcamento.id).eq("tipo", "despesa");
    if (res.error) throw new Error(res.error.message);
    itens = res.data || [];
  }

  if (!itens.length) {
    const res = await supabase.from("orcamentos_financeiros").select("*, categorias_financeiras(nome), centros_custo(nome)").eq("carteira_id", carteira_id).eq("ano", ano).eq("mes", mes).gt("valor_previsto", 0);
    if (res.error) throw new Error(res.error.message);
    itens = (res.data || []).map((x: any) => ({
      id: x.id,
      categoria_id: x.categoria_id,
      centro_id: x.centro_custo_id,
      valor_previsto: x.valor_previsto,
      categorias: x.categorias_financeiras,
      centros_custo: x.centros_custo,
    }));
  }

  const rows = itens.map((item: any) => ({
    carteira_id,
    descricao: item.categorias?.nome || "Despesa prevista",
    fornecedor: item.categorias?.nome || "Despesa prevista",
    valor: Number(item.valor_previsto || 0),
    vencimento,
    competencia: firstDay(ym),
    categoria_id: item.categoria_id || null,
    centro_id: item.centro_id || null,
    status: "previsto",
    tipo_origem: "orcamento",
    origem_id: item.id || null,
  })).filter((row) => row.valor > 0);

  if (!rows.length) throw new Error("Não encontrei despesas previstas para gerar contas a pagar.");

  for (const row of rows) {
    const exists = await supabase.from("contas_pagar").select("id").eq("carteira_id", row.carteira_id).eq("competencia", row.competencia).eq("descricao", row.descricao).eq("tipo_origem", "orcamento").maybeSingle();
    if (exists.error) throw new Error(exists.error.message);
    if (!exists.data) await ensureOk(supabase.from("contas_pagar").insert(row));
  }

  revalidatePath("/app/orcamento");
  revalidatePath("/app/pagar");
  revalidatePath("/app/cockpit");
}
