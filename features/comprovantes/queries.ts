import { createClient } from "@/lib/supabase/server";
import { ymFromDate, firstDay, lastDay } from "@/features/contas-pagar/queries";
export function currency(value: number | string | null | undefined) { return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
export async function getComprovantesContext(mes?: string, carteiraId = "all") {
  const supabase = await createClient();
  const ym = ymFromDate(mes);
  const [carteirasRes, categoriasRes, centrosRes, contasRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,ativo,cor_principal").eq("ativo", true).order("nome"),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
    supabase.from("contas_pagar").select("id,descricao,fornecedor,valor,status,competencia,carteira_id").gte("competencia", firstDay(ym)).lte("competencia", lastDay(ym)).order("descricao"),
  ]);
  for (const res of [carteirasRes, categoriasRes, centrosRes, contasRes]) if (res.error) throw new Error(res.error.message);
  let compQuery = supabase.from("comprovantes_financeiros").select("*, carteiras(nome), contas_pagar(descricao,status,valor)").gte("data_documento", firstDay(ym)).lte("data_documento", lastDay(ym)).order("criado_em", { ascending: false });
  if (carteiraId && carteiraId !== "all") compQuery = compQuery.eq("carteira_id", carteiraId);
  const compRes = await compQuery;
  if (compRes.error) throw new Error(compRes.error.message);
  const comprovantes = compRes.data || [];
  return { ym, carteiras: carteirasRes.data || [], categorias: categoriasRes.data || [], centros: centrosRes.data || [], contasPagar: contasRes.data || [], comprovantes, resumo: { pendentes: comprovantes.filter((c: any) => c.status === "pendente").length, lidos: comprovantes.filter((c: any) => c.status === "lido").length, conciliados: comprovantes.filter((c: any) => c.status === "conciliado").length } };
}
