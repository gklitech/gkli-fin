"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertCompetenciaAberta, assertContaPagarEditavel } from "@/lib/financeiro/competencia";
function text(formData: FormData, key: string) { const v = formData.get(key); return typeof v === "string" ? v.trim() : ""; }
function nullable(formData: FormData, key: string) { const v = text(formData, key); return v || null; }
function money(formData: FormData, key: string) { const raw = text(formData, key).replace(/R\$/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", "."); const n = Number(raw); return Number.isFinite(n) ? n : 0; }
async function ensureOk<T>(p: PromiseLike<{ data: T; error: any }>) { const { data, error } = await p; if (error) throw new Error(error.message); return data; }
function refresh() { revalidatePath("/app/comprovantes"); revalidatePath("/app/pagar"); revalidatePath("/app/cockpit"); }

export async function registrarComprovante(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const data_documento = text(formData, "data_documento");
  const valor = money(formData, "valor");
  const favorecido = text(formData, "favorecido");
  if (!carteira_id || !data_documento || !valor) throw new Error("Informe carteira, data e valor do comprovante.");
  await assertCompetenciaAberta(supabase, carteira_id, data_documento.slice(0, 7), "registrar comprovantes");
  const file = formData.get("arquivo");
  const arquivo_nome = typeof File !== "undefined" && file instanceof File && file.name ? file.name : nullable(formData, "arquivo_nome");
  const conta_pagar_id = nullable(formData, "conta_pagar_id");

  const comp: any = await ensureOk(supabase.from("comprovantes_financeiros").insert({ carteira_id, conta_pagar_id, arquivo_nome, arquivo_url: nullable(formData, "arquivo_url"), favorecido: favorecido || null, valor, data_documento, categoria_id: nullable(formData, "categoria_id"), centro_id: nullable(formData, "centro_id"), status: conta_pagar_id ? "conciliado" : "pendente", observacoes: nullable(formData, "observacoes") }).select("id").single());

  if (conta_pagar_id) {
    await assertContaPagarEditavel(supabase, conta_pagar_id, "vincular comprovante");
    await ensureOk(supabase.from("contas_pagar").update({ comprovante_url: comp.id, valor_pago: valor, data_pagamento: data_documento, status: "pago" }).eq("id", conta_pagar_id));
  } else if (text(formData, "criar_conta") === "on") {
    await ensureOk(supabase.from("contas_pagar").insert({ carteira_id, descricao: favorecido || "Comprovante pendente", fornecedor: favorecido || null, valor, vencimento: data_documento, competencia: `${data_documento.slice(0, 7)}-01`, categoria_id: nullable(formData, "categoria_id"), centro_id: nullable(formData, "centro_id"), status: "aberto", tipo_origem: "comprovante", origem_id: comp.id, comprovante_url: comp.id }));
  }
  refresh();
}

export async function marcarComprovanteLido(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  if (!id) throw new Error("Comprovante inválido.");
  await ensureOk(supabase.from("comprovantes_financeiros").update({ status: "lido" }).eq("id", id));
  refresh();
}
