"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { firstDay, lastDay, ymFromDate } from "@/features/contas-pagar/queries";
import { assertCompetenciaAberta } from "@/lib/financeiro/competencia";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function dueDate(ym: string, day = 5) {
  const last = Number(lastDay(ym).slice(8, 10));
  return `${ym}-${String(Math.min(Math.max(Number(day || 5), 1), last)).padStart(2, "0")}`;
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

export async function gerarContasPagarFolha(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const mes = ymFromDate(text(formData, "mes"));
  if (!carteira_id) throw new Error("Selecione uma carteira para gerar a folha.");
  await assertCompetenciaAberta(supabase, carteira_id, mes, "gerar folha");

  const { data: pessoas, error } = await supabase
    .from("pessoas")
    .select("*")
    .eq("carteira_id", carteira_id)
    .eq("ativo", true);
  if (error) throw new Error(error.message);

  const eventos = (pessoas || []).flatMap((pessoa: any) => {
    const base = { carteira_id, pessoa_id: pessoa.id, competencia: firstDay(mes), tipo_origem: "folha" };
    return [
      { ...base, tipo_folha: "vale_transporte", descricao: `Vale transporte - ${pessoa.nome}`, fornecedor: pessoa.nome, valor: Number(pessoa.valor_vt || 0), vencimento: dueDate(mes, pessoa.dia_vt || 30) },
      { ...base, tipo_folha: "adiantamento", descricao: `Adiantamento - ${pessoa.nome}`, fornecedor: pessoa.nome, valor: Number(pessoa.valor_adiantamento || 0), vencimento: dueDate(mes, pessoa.dia_adiantamento || 20) },
      { ...base, tipo_folha: "comissao", descricao: `Comissão - ${pessoa.nome}`, fornecedor: pessoa.nome, valor: Number(pessoa.valor_comissao || 0), vencimento: dueDate(mes, pessoa.dia_comissao || 15) },
      { ...base, tipo_folha: "salario", descricao: `Salário - ${pessoa.nome}`, fornecedor: pessoa.nome, valor: Number(pessoa.salario_base || 0), vencimento: dueDate(mes, pessoa.dia_salario || 5) },
      { ...base, tipo_folha: "honorarios", descricao: `Participação em honorários - ${pessoa.nome}`, fornecedor: pessoa.nome, valor: Number(pessoa.valor_honorarios_participacao || 0), vencimento: dueDate(mes, pessoa.dia_comissao || 15) },
    ].filter((evento) => evento.valor > 0);
  });

  if (!eventos.length) throw new Error("Não encontrei eventos de folha com valor para essa carteira/mês.");

  for (const evento of eventos) {
    const { data: exists, error: existsError } = await supabase
      .from("contas_pagar")
      .select("id")
      .eq("carteira_id", carteira_id)
      .eq("pessoa_id", evento.pessoa_id)
      .eq("tipo_folha", evento.tipo_folha)
      .eq("competencia", evento.competencia)
      .maybeSingle();
    if (existsError) throw new Error(existsError.message);
    if (!exists) await ensureOk(supabase.from("contas_pagar").insert({ ...evento, status: "previsto" }));
  }

  revalidatePath("/app/folha");
  revalidatePath("/app/pagar");
  revalidatePath("/app/cockpit");
}
