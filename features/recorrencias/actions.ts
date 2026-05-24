"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ymFromDate, firstDay, lastDay } from "@/features/contas-pagar/queries";
import { assertCompetenciaAberta } from "@/lib/financeiro/competencia";

function text(formData: FormData, key: string) { const v = formData.get(key); return typeof v === "string" ? v.trim() : ""; }
function nullable(formData: FormData, key: string) { const v = text(formData, key); return v || null; }
function money(formData: FormData, key: string) { const raw = text(formData, key).replace(/R\$/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", "."); const n = Number(raw); return Number.isFinite(n) ? n : 0; }
function int(formData: FormData, key: string, fallback = 10) { const n = Number(text(formData, key)); return Number.isFinite(n) ? n : fallback; }
async function ensureOk<T>(p: PromiseLike<{ data: T; error: any }>) { const { data, error } = await p; if (error) throw new Error(error.message); return data; }
function dueDate(ym: string, day: number) { const last = Number(lastDay(ym).slice(8, 10)); return `${ym}-${String(Math.min(Math.max(day, 1), last)).padStart(2, "0")}`; }
function refresh() { revalidatePath("/app/recorrencias"); revalidatePath("/app/pagar"); revalidatePath("/app/cockpit"); }

export async function criarRecorrencia(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const descricao = text(formData, "descricao");
  const valor = money(formData, "valor");
  if (!carteira_id || !descricao || !valor) throw new Error("Informe carteira, descrição e valor.");
  await ensureOk(supabase.from("recorrencias").insert({ carteira_id, descricao, valor, dia_vencimento: int(formData, "dia_vencimento", 10), tipo: text(formData, "tipo") || "mensal", ativo: true }));
  refresh();
}

export async function alternarRecorrencia(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const ativo = text(formData, "ativo") === "true";
  if (!id) throw new Error("Recorrência inválida.");
  await ensureOk(supabase.from("recorrencias").update({ ativo }).eq("id", id));
  refresh();
}

export async function gerarContasRecorrentes(formData: FormData) {
  const supabase = await createClient();
  const ym = ymFromDate(text(formData, "mes"));
  const carteira_id = nullable(formData, "carteira_id");
  let query = supabase.from("recorrencias").select("*").eq("ativo", true);
  if (carteira_id) {
    await assertCompetenciaAberta(supabase, carteira_id, ym, "gerar recorrências");
    query = query.eq("carteira_id", carteira_id);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);

  for (const rec of data || []) {
    await assertCompetenciaAberta(supabase, rec.carteira_id, ym, "gerar recorrências");
    const vencimento = dueDate(ym, Number(rec.dia_vencimento || 10));
    const { data: exists, error: existsError } = await supabase
      .from("contas_pagar")
      .select("id")
      .eq("recorrencia_id", rec.id)
      .eq("competencia", firstDay(ym))
      .maybeSingle();
    if (existsError) throw new Error(existsError.message);
    if (!exists) {
      await ensureOk(supabase.from("contas_pagar").insert({ carteira_id: rec.carteira_id, descricao: rec.descricao, fornecedor: rec.descricao, valor: rec.valor, vencimento, competencia: firstDay(ym), status: "previsto", recorrencia_id: rec.id, tipo_origem: "recorrencia" }));
    }
  }
  refresh();
}
