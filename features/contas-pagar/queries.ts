import { createClient } from "@/lib/supabase/server";

export function currency(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ymFromDate(value?: string) {
  if (value && /^\d{4}-\d{2}$/.test(value)) return value;
  return new Date().toISOString().slice(0, 7);
}

export function firstDay(ym: string) {
  return `${ym}-01`;
}

export function lastDay(ym: string) {
  const [ano, mes] = ym.split("-").map(Number);
  return new Date(Date.UTC(ano, mes, 0)).toISOString().slice(0, 10);
}

export async function getContasPagarContext(mes?: string, carteiraId?: string) {
  const supabase = await createClient();
  const competencia = ymFromDate(mes);
  const inicio = firstDay(competencia);
  const fim = lastDay(competencia);

  const [carteirasRes, contasRes, categoriasRes, centrosRes, pessoasRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,tipo,cor_principal,ativo").eq("ativo", true).order("nome"),
    supabase.from("contas_financeiras").select("id,nome,banco,tipo,carteira_id,ativo").eq("ativo", true).order("nome"),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
    supabase.from("pessoas").select("*").eq("ativo", true).order("nome"),
  ]);

  for (const res of [carteirasRes, contasRes, categoriasRes, centrosRes, pessoasRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  let query = supabase
    .from("contas_pagar")
    .select("*, carteiras(nome,cor_principal), categorias(nome), centros_custo(nome), pessoas(nome,tipo)")
    .gte("competencia", inicio)
    .lte("competencia", fim)
    .order("vencimento", { ascending: true });

  if (carteiraId && carteiraId !== "all") query = query.eq("carteira_id", carteiraId);

  const contasPagarRes = await query;
  if (contasPagarRes.error) throw new Error(contasPagarRes.error.message);

  const contasPagar = contasPagarRes.data || [];
  const aberto = contasPagar.filter((x: any) => !["pago", "conciliado", "cancelado"].includes(x.status)).reduce((a: number, x: any) => a + Number(x.valor || 0), 0);
  const pago = contasPagar.filter((x: any) => ["pago", "conciliado"].includes(x.status)).reduce((a: number, x: any) => a + Number(x.valor_pago || x.valor || 0), 0);
  const folha = contasPagar.filter((x: any) => x.tipo_origem === "folha" || x.tipo_folha).reduce((a: number, x: any) => a + Number(x.valor || 0), 0);

  return {
    mes: competencia,
    inicio,
    fim,
    carteiras: carteirasRes.data || [],
    contas: contasRes.data || [],
    categorias: categoriasRes.data || [],
    centros: centrosRes.data || [],
    pessoas: pessoasRes.data || [],
    contasPagar,
    resumo: {
      total: contasPagar.length,
      aberto,
      pago,
      folha,
      atrasadas: contasPagar.filter((x: any) => x.status === "atrasado").length,
    },
  };
}
