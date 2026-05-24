import type { SupabaseClient } from "@supabase/supabase-js";
import { GX_EVENTOS, GX_ORIGENS } from "../constants/gx";
import { registrarGxEvento } from "./gx-events";

type GxHookBase = {
  supabase: SupabaseClient;
  usuarioId: string;
  carteiraId?: string | null;
};

export async function gxLancamentoCategorizado(params: GxHookBase & {
  lancamentoId: string;
  categoriaId: string;
}) {
  return registrarGxEvento(params.supabase, {
    usuarioId: params.usuarioId,
    carteiraId: params.carteiraId,
    tipoEvento: GX_EVENTOS.LANCAMENTO_CATEGORIZADO,
    origem: GX_ORIGENS.FIN_LANCAMENTOS,
    referenciaTipo: GX_ORIGENS.FIN_LANCAMENTOS,
    referenciaId: params.lancamentoId,
    idempotencyKey: `fin-lancamento-categorizado-${params.lancamentoId}`,
    metadados: {
      lancamento_id: params.lancamentoId,
      categoria_id: params.categoriaId,
    },
  });
}

export async function gxConciliacaoRealizada(params: GxHookBase & {
  movimentacaoId: string;
}) {
  return registrarGxEvento(params.supabase, {
    usuarioId: params.usuarioId,
    carteiraId: params.carteiraId,
    tipoEvento: GX_EVENTOS.CONCILIACAO_REALIZADA,
    origem: GX_ORIGENS.FIN_MOVIMENTACOES_BANCARIAS,
    referenciaTipo: GX_ORIGENS.FIN_MOVIMENTACOES_BANCARIAS,
    referenciaId: params.movimentacaoId,
    idempotencyKey: `fin-conciliacao-realizada-${params.movimentacaoId}`,
    metadados: {
      movimentacao_id: params.movimentacaoId,
    },
  });
}

export async function gxPagamentoNoPrazo(params: GxHookBase & {
  contaId: string;
  vencimento?: string | null;
  dataPagamento?: string | null;
}) {
  return registrarGxEvento(params.supabase, {
    usuarioId: params.usuarioId,
    carteiraId: params.carteiraId,
    tipoEvento: GX_EVENTOS.PAGAMENTO_NO_PRAZO,
    origem: GX_ORIGENS.FIN_CONTAS_PAGAR,
    referenciaTipo: GX_ORIGENS.FIN_CONTAS_PAGAR,
    referenciaId: params.contaId,
    idempotencyKey: `fin-pagamento-no-prazo-${params.contaId}`,
    metadados: {
      conta_id: params.contaId,
      vencimento: params.vencimento,
      data_pagamento: params.dataPagamento,
    },
  });
}

export async function gxFechamentoMensal(params: GxHookBase & {
  fechamentoId: string;
  resultado?: number | null;
}) {
  const evento = await registrarGxEvento(params.supabase, {
    usuarioId: params.usuarioId,
    carteiraId: params.carteiraId,
    tipoEvento: GX_EVENTOS.FECHAMENTO_MENSAL,
    origem: GX_ORIGENS.FIN_FECHAMENTOS_MENSAIS,
    referenciaTipo: GX_ORIGENS.FIN_FECHAMENTOS_MENSAIS,
    referenciaId: params.fechamentoId,
    idempotencyKey: `fin-fechamento-mensal-${params.fechamentoId}`,
    metadados: {
      fechamento_id: params.fechamentoId,
      resultado: params.resultado ?? null,
    },
  });

  if ((params.resultado ?? 0) > 0) {
    await registrarGxEvento(params.supabase, {
      usuarioId: params.usuarioId,
      carteiraId: params.carteiraId,
      tipoEvento: GX_EVENTOS.FECHAMENTO_MENSAL_POSITIVO,
      origem: GX_ORIGENS.FIN_FECHAMENTOS_MENSAIS,
      referenciaTipo: GX_ORIGENS.FIN_FECHAMENTOS_MENSAIS,
      referenciaId: params.fechamentoId,
      idempotencyKey: `fin-fechamento-mensal-positivo-${params.fechamentoId}`,
      metadados: {
        fechamento_id: params.fechamentoId,
        resultado: params.resultado,
      },
    });
  }

  return evento;
}
