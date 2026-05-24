"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
}

function numeric(formData: FormData, key: string, fallback = 0) {
  const raw = text(formData, key).replace(".", "").replace(",", ".");
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function bool(formData: FormData, key: string, fallback = true) {
  const value = text(formData, key);
  if (!value) return fallback;
  return value === "true" || value === "on" || value === "1";
}

async function ensureOk<T>(promise: PromiseLike<{ data: T; error: any }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

function refreshGestao() {
  revalidatePath("/app/gestao");
  revalidatePath("/app/gestao/carteiras");
  revalidatePath("/app/gestao/contas");
  revalidatePath("/app/gestao/categorias");
  revalidatePath("/app/gestao/centros-custo");
  revalidatePath("/app/cadastros/carteiras");
}

export async function criarCarteira(formData: FormData) {
  const supabase = await createClient();
  const nome = text(formData, "nome");
  if (!nome) throw new Error("Informe o nome da carteira.");

  await ensureOk(
    supabase.from("carteiras").insert({
      nome,
      tipo: text(formData, "tipo") || "empresarial",
      cor_principal: text(formData, "cor_principal") || "#0F4C81",
      ativo: true,
    })
  );

  refreshGestao();
}

export async function atualizarCarteira(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const nome = text(formData, "nome");
  if (!id || !nome) throw new Error("Carteira inválida.");

  await ensureOk(
    supabase.from("carteiras").update({
      nome,
      tipo: text(formData, "tipo") || "empresarial",
      cor_principal: text(formData, "cor_principal") || "#0F4C81",
      ativo: bool(formData, "ativo", true),
    }).eq("id", id)
  );

  refreshGestao();
}

export async function alternarCarteira(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const ativo = bool(formData, "ativo", true);
  if (!id) throw new Error("Carteira inválida.");

  await ensureOk(supabase.from("carteiras").update({ ativo }).eq("id", id));
  refreshGestao();
}

export async function criarContaFinanceira(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = text(formData, "carteira_id");
  const nome = text(formData, "nome");
  if (!carteira_id || !nome) throw new Error("Informe carteira e nome da conta.");

  await ensureOk(
    supabase.from("contas_financeiras").insert({
      carteira_id,
      nome,
      banco: nullableText(formData, "banco"),
      tipo: text(formData, "tipo") || "conta_corrente",
      saldo_inicial: numeric(formData, "saldo_inicial"),
      ativo: true,
    })
  );

  refreshGestao();
}

export async function atualizarContaFinanceira(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const carteira_id = text(formData, "carteira_id");
  const nome = text(formData, "nome");
  if (!id || !carteira_id || !nome) throw new Error("Conta financeira inválida.");

  await ensureOk(
    supabase.from("contas_financeiras").update({
      carteira_id,
      nome,
      banco: nullableText(formData, "banco"),
      tipo: text(formData, "tipo") || "conta_corrente",
      saldo_inicial: numeric(formData, "saldo_inicial"),
      ativo: bool(formData, "ativo", true),
    }).eq("id", id)
  );

  refreshGestao();
}

export async function criarCategoria(formData: FormData) {
  const supabase = await createClient();
  const nome = text(formData, "nome");
  if (!nome) throw new Error("Informe o nome da categoria.");

  await ensureOk(
    supabase.from("categorias").insert({
      carteira_id: nullableText(formData, "carteira_id"),
      nome,
      tipo: text(formData, "tipo") || "ambos",
      centro_id: nullableText(formData, "centro_id"),
    })
  );

  refreshGestao();
}

export async function atualizarCategoria(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const nome = text(formData, "nome");
  if (!id || !nome) throw new Error("Categoria inválida.");

  await ensureOk(
    supabase.from("categorias").update({
      carteira_id: nullableText(formData, "carteira_id"),
      nome,
      tipo: text(formData, "tipo") || "ambos",
      centro_id: nullableText(formData, "centro_id"),
    }).eq("id", id)
  );

  refreshGestao();
}

export async function criarCentroCusto(formData: FormData) {
  const supabase = await createClient();
  const nome = text(formData, "nome");
  if (!nome) throw new Error("Informe o nome do centro de custo.");

  await ensureOk(
    supabase.from("centros_custo").insert({
      carteira_id: nullableText(formData, "carteira_id"),
      nome,
    })
  );

  refreshGestao();
}

export async function atualizarCentroCusto(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  const nome = text(formData, "nome");
  if (!id || !nome) throw new Error("Centro de custo inválido.");

  await ensureOk(
    supabase.from("centros_custo").update({
      carteira_id: nullableText(formData, "carteira_id"),
      nome,
    }).eq("id", id)
  );

  refreshGestao();
}
