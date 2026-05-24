export const GX_EVENTOS = {
  LANCAMENTO_CATEGORIZADO: "lancamento_categorizado",
  CONCILIACAO_REALIZADA: "conciliacao_realizada",
  PAGAMENTO_NO_PRAZO: "pagamento_no_prazo",
  FECHAMENTO_MENSAL: "fechamento_mensal",
  FECHAMENTO_MENSAL_POSITIVO: "fechamento_mensal_positivo",
  ORCAMENTO_RESPEITADO: "orcamento_respeitado",
  PREVISAO_ASSERTIVA: "previsao_assertiva",
} as const;

export const GX_ORIGENS = {
  FIN_LANCAMENTOS: "fin.lancamentos",
  FIN_CONTAS_PAGAR: "fin.contas_pagar",
  FIN_MOVIMENTACOES_BANCARIAS: "fin.movimentacoes_bancarias",
  FIN_FECHAMENTOS_MENSAIS: "fin.fechamentos_mensais",
  FIN_ORCAMENTOS: "fin.orcamentos",
  FIN_FLUXO_CAIXA: "fin.fluxo_caixa",
} as const;
