"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function text(formData: FormData, key: string) { const v = formData.get(key); return typeof v === "string" ? v.trim() : ""; }
function nullable(formData: FormData, key: string) { const v = text(formData, key); return v || null; }
function num(formData: FormData, key: string, fallback = 100) { const n = Number(text(formData, key)); return Number.isFinite(n) ? n : fallback; }
async function ensureOk<T>(p: PromiseLike<{ data: T; error: any }>) { const { data, error } = await p; if (error) throw new Error(error.message); return data; }

function refresh() { revalidatePath("/app/regras"); revalidatePath("/app/importacoes"); revalidatePath("/app/cockpit"); }

export async function criarRegra(formData: FormData) {
  const supabase = await createClient();
  const termo = text(formData, "termo");
  if (!termo) throw new Error("Informe o termo da regra.");

  const categoria_id = nullable(formData, "categoria_id");
  const centro_id = nullable(formData, "centro_id");
  const carteira_id = nullable(formData, "carteira_id");
  const confianca = Math.min(100, Math.max(0, num(formData, "confianca", 100)));

  await ensureOk(supabase.from("regras_categorizacao").insert({ carteira_id, termo, categoria_id, centro_id, ativo: true }));

  await ensureOk(supabase.from("regras_classificacao").insert({ carteira_id, termo, categoria_id: null, centro_custo_id: centro_id, confianca, ativo: true }));

  refresh();
}

export async function alternarRegra(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const origem = text(formData, "origem");
  const ativo = text(formData, "ativo") === "true";
  if (!id) throw new Error("Regra inválida.");
  const tabela = origem === "classificacao" ? "regras_classificacao" : "regras_categorizacao";
  await ensureOk(supabase.from(tabela).update({ ativo }).eq("id", id));
  refresh();
}

export async function excluirRegra(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const origem = text(formData, "origem");
  if (!id) throw new Error("Regra inválida.");
  const tabela = origem === "classificacao" ? "regras_classificacao" : "regras_categorizacao";
  await ensureOk(supabase.from(tabela).delete().eq("id", id));
  refresh();
}
