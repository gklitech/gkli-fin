"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
function text(formData: FormData, key: string) { const v = formData.get(key); return typeof v === "string" ? v.trim() : ""; }
function money(formData: FormData, key: string) { const raw = text(formData, key).replace(/R\$/gi, "").replace(/\s/g, "").replace(/\./g, "").replace(",", "."); const n = Number(raw); return Number.isFinite(n) ? n : 0; }
async function ensureOk<T>(p: PromiseLike<{ data: T; error: any }>) { const { data, error } = await p; if (error) throw new Error(error.message); return data; }
function refresh() { revalidatePath("/app/fundos"); revalidatePath("/app/cockpit"); }
export async function salvarFundo(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const carteira_id = text(formData, "carteira_id");
  const nome = text(formData, "nome");
  if (!carteira_id || !nome) throw new Error("Informe carteira e nome do fundo.");
  const row = { carteira_id, nome, saldo_atual: money(formData, "saldo_atual"), meta: money(formData, "meta"), aporte_mensal: money(formData, "aporte_mensal") };
  if (id) await ensureOk(supabase.from("fundos").update(row).eq("id", id)); else await ensureOk(supabase.from("fundos").insert(row));
  refresh();
}
