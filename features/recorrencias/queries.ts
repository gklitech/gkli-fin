import { createClient } from "@/lib/supabase/server";
import { ymFromDate, firstDay, lastDay } from "@/features/contas-pagar/queries";

export function currency(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export async function getRecorrenciasContext(mes?: string, carteiraId = "all") {
  const supabase = await createClient();
  const ym = ymFromDate(mes);
  const [carteirasRes, categoriasRes, centrosRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,ativo,cor_principal").eq("ativo", true).order("nome"),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
  ]);
  for (const res of [carteirasRes, categoriasRes, centrosRes]) if (res.error) throw new Error(res.error.message);

  let recQuery = supabase.from("recorrencias").select("*, carteiras(nome,cor_principal)").order("ativo", { ascending: false }).order("descricao");
  if (carteiraId && carteiraId !== "all") recQuery = recQuery.eq("carteira_id", carteiraId);
  const recRes = await recQuery;
  if (recRes.error) throw new Error(recRes.error.message);

  let contasQuery = supabase.from("contas_pagar").select("id,recorrencia_id,valor,status,vencimento").gte("competencia", firstDay(ym)).lte("competencia", lastDay(ym));
  if (carteiraId && carteiraId !== "all") contasQuery = contasQuery.eq("carteira_id", carteiraId);
  const contasRes = await contasQuery;
  if (contasRes.error) throw new Error(contasRes.error.message);

  const recorrencias = recRes.data || [];
  const contas = contasRes.data || [];
  const geradas = new Set(contas.filter((c: any) => c.recorrencia_id).map((c: any) => c.recorrencia_id));
  const totalMensal = recorrencias.filter((r: any) => r.ativo).reduce((a: number, r: any) => a + Number(r.valor || 0), 0);

  return { ym, carteiras: carteirasRes.data || [], categorias: categoriasRes.data || [], centros: centrosRes.data || [], recorrencias, contas, geradas, resumo: { total: recorrencias.length, ativas: recorrencias.filter((r: any) => r.ativo).length, totalMensal } };
}
