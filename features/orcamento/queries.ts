import { createClient } from "@/lib/supabase/server";
import { ymFromDate } from "@/features/contas-pagar/queries";

export async function getOrcamentoContext(mes?: string, carteiraId = "all") {
  const supabase = await createClient();
  const ym = ymFromDate(mes);
  const [ano, mesNum] = ym.split("-").map(Number);

  const [carteirasRes, categoriasRes, categoriasFinRes, centrosRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,tipo,cor_principal,ativo").eq("ativo", true).order("nome"),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("categorias_financeiras").select("id,nome,tipo,ativo").eq("ativo", true).order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
  ]);

  for (const res of [carteirasRes, categoriasRes, categoriasFinRes, centrosRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  let orcQuery = supabase
    .from("orcamentos")
    .select("id,carteira_id,ano,mes,carteiras(nome),orcamento_itens(id,tipo,valor_previsto,categoria_id,centro_id,categorias(nome),centros_custo(nome))")
    .eq("ano", ano)
    .eq("mes", mesNum);

  let finQuery = supabase
    .from("orcamentos_financeiros")
    .select("*, carteiras(nome), categorias_financeiras(nome,tipo), centros_custo(nome)")
    .eq("ano", ano)
    .eq("mes", mesNum);

  let contasQuery = supabase
    .from("contas_pagar")
    .select("id,carteira_id,valor,valor_pago,status,tipo_origem,competencia")
    .gte("competencia", `${ym}-01`)
    .lte("competencia", `${ym}-31`);

  if (carteiraId !== "all") {
    orcQuery = orcQuery.eq("carteira_id", carteiraId);
    finQuery = finQuery.eq("carteira_id", carteiraId);
    contasQuery = contasQuery.eq("carteira_id", carteiraId);
  }

  const [orcRes, finRes, contasRes] = await Promise.all([orcQuery, finQuery, contasQuery]);
  for (const res of [orcRes, finRes, contasRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  const itensLegado = (orcRes.data || []).flatMap((orc: any) => (orc.orcamento_itens || []).map((item: any) => ({ ...item, carteira_id: orc.carteira_id, carteira_nome: orc.carteiras?.nome })));
  const itensFinanceiros = finRes.data || [];
  const previstoLegado = itensLegado.reduce((a: number, b: any) => a + Number(b.valor_previsto || 0), 0);
  const previstoFinanceiro = itensFinanceiros.reduce((a: number, b: any) => a + Number(b.valor_previsto || 0), 0);
  const realizado = (contasRes.data || []).filter((c: any) => ["pago", "conciliado"].includes(c.status)).reduce((a: number, c: any) => a + Number(c.valor_pago || c.valor || 0), 0);

  return {
    mes: ym,
    ano,
    mesNum,
    carteiras: carteirasRes.data || [],
    categorias: categoriasRes.data || [],
    categoriasFinanceiras: categoriasFinRes.data || [],
    centros: centrosRes.data || [],
    itensLegado,
    itensFinanceiros,
    resumo: { previsto: previstoLegado || previstoFinanceiro, realizado, diferenca: realizado - (previstoLegado || previstoFinanceiro) },
  };
}
