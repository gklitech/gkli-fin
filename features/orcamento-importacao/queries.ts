import { createClient } from "@/lib/supabase/server";
import { ymFromDate } from "@/features/contas-pagar/queries";

export async function getImportacaoOrcamentoFormContext(mes?: string, carteiraId = "all") {
  const supabase = await createClient();
  const ym = ymFromDate(mes);

  const [carteirasRes, recentesRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,ativo,cor_principal").eq("ativo", true).order("nome"),
    supabase
      .from("importacoes_orcamento")
      .select("id,nome_arquivo,competencia,status,modo,criado_em,carteiras(nome)")
      .order("criado_em", { ascending: false })
      .limit(8),
  ]);

  if (carteirasRes.error) throw new Error(carteirasRes.error.message);
  if (recentesRes.error) throw new Error(recentesRes.error.message);

  return {
    mes: ym,
    carteiraId,
    carteiras: carteirasRes.data || [],
    recentes: recentesRes.data || [],
  };
}

export async function getImportacaoOrcamentoDetalhe(id: string) {
  const supabase = await createClient();
  const [impRes, itensRes] = await Promise.all([
    supabase.from("importacoes_orcamento").select("*, carteiras(nome)").eq("id", id).single(),
    supabase.from("importacoes_orcamento_itens").select("*").eq("importacao_id", id).order("linha"),
  ]);

  if (impRes.error) throw new Error(impRes.error.message);
  if (itensRes.error) throw new Error(itensRes.error.message);

  const itens = itensRes.data || [];
  const validos = itens.filter((item: any) => item.status === "valido");
  const erros = itens.filter((item: any) => item.status === "erro");
  const total = validos.reduce((acc: number, item: any) => acc + Number(item.valor_previsto || 0), 0);
  const despesas = validos.filter((item: any) => item.tipo === "despesa").reduce((acc: number, item: any) => acc + Number(item.valor_previsto || 0), 0);
  const receitas = validos.filter((item: any) => item.tipo === "receita").reduce((acc: number, item: any) => acc + Number(item.valor_previsto || 0), 0);

  return {
    importacao: impRes.data,
    itens,
    resumo: { total, despesas, receitas, validos: validos.length, erros: erros.length, linhas: itens.length },
  };
}
