"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { firstDay, lastDay, ymFromDate } from "./queries";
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


function pagarUrl(params: { carteira?: string; mes?: string; aviso?: string; sucesso?: string; erro?: string }) {
  const qs = new URLSearchParams();
  if (params.carteira) qs.set("carteira", params.carteira);
  if (params.mes) qs.set("mes", params.mes);
  if (params.aviso) qs.set("aviso", params.aviso);
  if (params.sucesso) qs.set("sucesso", params.sucesso);
  if (params.erro) qs.set("erro", params.erro);
  const query = qs.toString();
  return query ? `/app/pagar?${query}` : "/app/pagar";
}

function dueDate(ym: string, day = 10) {
  const [, mes] = ym.split("-").map(Number);
  const last = Number(lastDay(ym).slice(8, 10));
  return `${ym}-${String(Math.min(Math.max(day, 1), last)).padStart(2, "0")}`;
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

export async function criarContaPagar(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const descricao = text(formData, "descricao");
  const valor = money(formData, "valor");
  const vencimento = text(formData, "vencimento");

  if (!carteira_id || !descricao || !valor || !vencimento) {
    throw new Error("Informe carteira, descrição, valor e vencimento.");
  }
  await assertCompetenciaAberta(supabase, carteira_id, vencimento.slice(0, 7), "criar contas a pagar");

  await ensureOk(supabase.from("contas_pagar").insert({
    carteira_id,
    conta_id: nullable(formData, "conta_id"),
    descricao,
    fornecedor: nullable(formData, "fornecedor"),
    valor,
    vencimento,
    competencia: text(formData, "competencia") || vencimento.slice(0, 7) + "-01",
    categoria_id: nullable(formData, "categoria_id"),
    centro_id: nullable(formData, "centro_id"),
    status: text(formData, "status") || "aberto",
    tipo_origem: text(formData, "tipo_origem") || "manual",
  }));

  revalidatePath("/app/pagar");
  revalidatePath("/app/cockpit");
}

export async function gerarContasPagarDoOrcamento(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const mes = ymFromDate(text(formData, "mes"));
  if (!carteira_id) redirect(pagarUrl({ mes, erro: "selecione_carteira" }));
  await assertCompetenciaAberta(supabase, carteira_id, mes, "gerar contas pelo orçamento");

  const [ano, mesNum] = mes.split("-").map(Number);

  const { data: orcamento } = await supabase
    .from("orcamentos")
    .select("id")
    .eq("carteira_id", carteira_id)
    .eq("ano", ano)
    .eq("mes", mesNum)
    .maybeSingle();

  let itens: any[] = [];
  if (orcamento?.id) {
    const { data, error } = await supabase
      .from("orcamento_itens")
      .select("*, categorias(nome), centros_custo(nome)")
      .eq("orcamento_id", orcamento.id)
      .eq("tipo", "despesa");
    if (error) throw new Error(error.message);
    itens = data || [];
  }

  if (!itens.length) {
    const { data, error } = await supabase
      .from("orcamentos_financeiros")
      .select("*, categorias_financeiras(nome), centros_custo(nome)")
      .eq("carteira_id", carteira_id)
      .eq("ano", ano)
      .eq("mes", mesNum)
      .gt("valor_previsto", 0);
    if (error) throw new Error(error.message);
    itens = (data || []).map((x: any) => ({
      categoria_id: x.categoria_id,
      centro_id: x.centro_custo_id,
      valor_previsto: x.valor_previsto,
      categorias: x.categorias_financeiras,
      centros_custo: x.centros_custo,
    }));
  }

  if (!itens.length) redirect(pagarUrl({ carteira: carteira_id, mes, aviso: "orcamento_vazio" }));

  const rows = itens.map((item: any) => {
    const categoriaNome = item.categorias?.nome || "Despesa prevista";
    return {
      carteira_id,
      descricao: categoriaNome,
      fornecedor: categoriaNome,
      valor: Number(item.valor_previsto || 0),
      vencimento: dueDate(mes, 10),
      competencia: firstDay(mes),
      categoria_id: item.categoria_id || null,
      centro_id: item.centro_id || null,
      status: "previsto",
      tipo_origem: "orcamento",
      origem_id: item.id || null,
    };
  }).filter((row) => row.valor > 0);

  if (!rows.length) redirect(pagarUrl({ carteira: carteira_id, mes, aviso: "orcamento_sem_valor" }));

  let criadas = 0;

  for (const row of rows) {
    const { data: exists, error: existsError } = await supabase
      .from("contas_pagar")
      .select("id")
      .eq("carteira_id", row.carteira_id)
      .eq("competencia", row.competencia)
      .eq("descricao", row.descricao)
      .eq("tipo_origem", "orcamento")
      .maybeSingle();
    if (existsError) throw new Error(existsError.message);
    if (!exists) {
      await ensureOk(supabase.from("contas_pagar").insert(row));
      criadas += 1;
    }
  }

  revalidatePath("/app/pagar");
  revalidatePath("/app/orcamento");
  revalidatePath("/app/cockpit");

  redirect(pagarUrl({
    carteira: carteira_id,
    mes,
    sucesso: criadas > 0 ? "orcamento_gerado" : "orcamento_ja_existia",
  }));
}
