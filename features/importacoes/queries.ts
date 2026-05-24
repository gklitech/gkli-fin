import { createClient } from "@/lib/supabase/server";

export async function getImportacoesContext(importacaoId?: string) {
  const supabase = await createClient();

  const [carteirasRes, contasRes, categoriasRes, centrosRes, importacoesRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,tipo,cor_principal,ativo").order("criado_em", { ascending: false }),
    supabase.from("contas_financeiras").select("id,nome,banco,tipo,carteira_id,ativo").order("criado_em", { ascending: false }),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
    supabase.from("importacoes_extrato").select("*").order("criado_em", { ascending: false }).limit(8),
  ]);

  for (const res of [carteirasRes, contasRes, categoriasRes, centrosRes, importacoesRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  let importacao = null;
  let itens: any[] = [];
  let resumoItens = { pendentes: 0, importados: 0, ignorados: 0, duplicados: 0 };

  if (importacaoId) {
    const importacaoRes = await supabase.from("importacoes_extrato").select("*").eq("id", importacaoId).single();
    if (importacaoRes.error) throw new Error(importacaoRes.error.message);
    importacao = importacaoRes.data;

    const resumoRes = await supabase
      .from("importacao_extrato_itens")
      .select("status")
      .eq("importacao_id", importacaoId);
    if (resumoRes.error) throw new Error(resumoRes.error.message);

    const todos = resumoRes.data || [];
    resumoItens = {
      pendentes: todos.filter((item: any) => item.status === "novo").length,
      importados: todos.filter((item: any) => item.status === "importado").length,
      ignorados: todos.filter((item: any) => item.status === "ignorado").length,
      duplicados: todos.filter((item: any) => item.status === "duplicado").length,
    };

    const itensRes = await supabase
      .from("importacao_extrato_itens")
      .select("*, categorias(nome,centro_id), centros_custo(nome)")
      .eq("importacao_id", importacaoId)
      .eq("status", "novo")
      .order("data", { ascending: true });
    if (itensRes.error) throw new Error(itensRes.error.message);

    const itensBase = itensRes.data || [];
    const contasPagarIds = Array.from(
      new Set(
        itensBase
          .flatMap((item: any) => [item.conta_pagar_id, item.candidato_conta_pagar_id])
          .filter(Boolean)
      )
    );

    let contasPagarPorId = new Map<string, any>();

    if (contasPagarIds.length) {
      const contasPagarRes = await supabase
        .from("contas_pagar")
        .select("id,descricao,valor,vencimento,status")
        .in("id", contasPagarIds);

      if (contasPagarRes.error) throw new Error(contasPagarRes.error.message);
      contasPagarPorId = new Map((contasPagarRes.data || []).map((conta: any) => [conta.id, conta]));
    }

    itens = itensBase.map((item: any) => ({
      ...item,
      contas_pagar: item.conta_pagar_id ? contasPagarPorId.get(item.conta_pagar_id) || null : null,
      candidato_conta_pagar: item.candidato_conta_pagar_id ? contasPagarPorId.get(item.candidato_conta_pagar_id) || null : null,
    }));
  }

  return {
    carteiras: carteirasRes.data || [],
    contas: contasRes.data || [],
    categorias: categoriasRes.data || [],
    centros: centrosRes.data || [],
    importacoes: importacoesRes.data || [],
    importacao,
    itens,
    resumoItens,
  };
}
