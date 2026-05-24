export type GxTipoEvento =
  | "lancamento_categorizado"
  | "conciliacao_realizada"
  | "pagamento_no_prazo"
  | "fechamento_mensal"
  | "fechamento_mensal_positivo"
  | "orcamento_respeitado"
  | "previsao_assertiva"
  | "streak_diaria"
  | "missao_concluida"
  | "conquista_desbloqueada";

export type RegistrarGxEventoInput = {
  usuarioId: string;
  tipoEvento: GxTipoEvento | string;
  origem?: string;
  pontos?: number | null;
  carteiraId?: string | null;
  referenciaTipo?: string | null;
  referenciaId?: string | null;
  idempotencyKey?: string | null;
  metadados?: Record<string, unknown>;
  ocorridoEm?: string | null;
};

export type GxResumoUsuario = {
  usuario_id: string;
  gx_total: number;
  gx_mes_atual: number;
  xp_total: number;
  nivel: number;
  ultimo_evento_em: string | null;
  conquistas_total: number;
  maior_streak_atual: number;
  melhor_streak_historico: number;
};

export type GxEventoRecente = {
  id: string;
  usuario_id: string;
  carteira_id: string | null;
  tipo_evento: string;
  tipo_evento_nome: string | null;
  origem: string;
  pontos: number;
  referencia_tipo: string | null;
  referencia_id: string | null;
  metadados: Record<string, unknown>;
  ocorrido_em: string;
  criado_em: string;
};
