import { createClient } from "@/lib/supabase/server";
import { firstDay, lastDay, ymFromDate } from "@/features/contas-pagar/queries";

const TOLERANCIA_ARREDONDAMENTO = 0.05;
const SUGESTAO_MINIMA = 50;
const SUGESTAO_FORTE = 75;

function norm(value: unknown) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOPWORDS = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "e",
  "a",
  "o",
  "os",
  "as",
  "ltda",
  "sa",
  "me",
  "eireli",
  "pagamento",
  "pgto",
  "pix",
  "ted",
  "doc",
  "boleto",
  "debito",
  "credito",
  "efetuado",
  "enviado",
  "recebido",
]);

function tokens(value: unknown) {
  return norm(value)
    .split(" ")
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

function cents(value: unknown) {
  return Math.round(Math.abs(Number(value || 0)) * 100);
}

function moneyFromCents(value: number) {
  return Number((value / 100).toFixed(2));
}

function diffMoney(left: unknown, right: unknown) {
  return moneyFromCents(cents(left) - cents(right));
}

function isArredondamento(diff: number) {
  return Math.abs(diff) <= TOLERANCIA_ARREDONDAMENTO;
}

function tokenOverlapScore(left: unknown, right: unknown) {
  const a = new Set(tokens(left));
  const b = new Set(tokens(right));
  if (!a.size || !b.size) return 0;

  let hits = 0;
  for (const token of a) if (b.has(token)) hits += 1;

  const base = Math.max(a.size, b.size);
  return Math.round((hits / base) * 30);
}

function daysBetween(a?: string, b?: string) {
  if (!a || !b) return 999;

  const da = new Date(`${a.slice(0, 10)}T00:00:00`).getTime();
  const db = new Date(`${b.slice(0, 10)}T00:00:00`).getTime();

  if (!Number.isFinite(da) || !Number.isFinite(db)) return 999;
  return Math.abs(da - db) / 86400000;
}

function score(mov: any, conta: any) {
  const reasons: string[] = [];
  const valorMov = cents(mov.valor);
  const valorConta = cents(conta.valor);
  const diff = moneyFromCents(valorMov - valorConta);
  const diffAbs = Math.abs(diff);
  const diffPct = valorMov ? Math.abs(valorMov - valorConta) / valorMov : 1;
  let points = 0;

  if (diffAbs === 0) {
    points += 45;
    reasons.push("valor igual");
  } else if (isArredondamento(diffAbs)) {
    points += 43;
    reasons.push("diferença de arredondamento");
  } else if (diffAbs <= 1) {
    points += 36;
    reasons.push("valor quase igual");
  } else if (diffPct <= 0.03) {
    points += 25;
    reasons.push("diferença até 3%");
  } else if (diffPct <= 0.08) {
    points += 12;
    reasons.push("diferença até 8%");
  }

  const days = daysBetween(mov.data, conta.vencimento);
  if (days <= 1) {
    points += 22;
    reasons.push("data próxima");
  } else if (days <= 3) {
    points += 18;
    reasons.push("até 3 dias");
  } else if (days <= 7) {
    points += 10;
    reasons.push("até 7 dias");
  }

  const nomeConta = `${conta.fornecedor || ""} ${conta.descricao || ""} ${conta.pessoas?.nome || ""}`;
  const textScore = tokenOverlapScore(mov.descricao, nomeConta);
  if (textScore >= 18) reasons.push("descrição parecida");
  else if (textScore >= 8) reasons.push("alguns termos coincidem");
  points += textScore;

  if (mov.categoria_id && conta.categoria_id && mov.categoria_id === conta.categoria_id) {
    points += 4;
    reasons.push("mesma categoria");
  }

  if (mov.centro_id && conta.centro_id && mov.centro_id === conta.centro_id) {
    points += 2;
    reasons.push("mesmo centro");
  }

  const finalScore = Math.min(points, 100);

  return {
    score: finalScore,
    reasons,
    diferenca: diff,
    diferencaAbs: diffAbs,
    arredondamento: isArredondamento(diffAbs),
    forte: finalScore >= SUGESTAO_FORTE,
    dias: days,
  };
}

function aprendizadoScore(mov: any, aprendizado: any) {
  const textScore = tokenOverlapScore(mov.descricao, `${aprendizado.movimentacao_descricao || ""} ${aprendizado.conta_descricao || ""} ${aprendizado.fornecedor || ""}`);
  const diffAbs = Math.abs(diffMoney(mov.valor, aprendizado.valor_referencia));
  let points = textScore;

  if (diffAbs === 0) points += 20;
  else if (diffAbs <= 1) points += 14;
  else if (diffAbs <= 10) points += 7;

  if (mov.categoria_id && aprendizado.categoria_id && mov.categoria_id === aprendizado.categoria_id) points += 6;
  if (mov.centro_id && aprendizado.centro_id && mov.centro_id === aprendizado.centro_id) points += 4;

  return Math.min(points, 100);
}

function badgeStatus(status?: string | null) {
  if (status === "divergente") return "Divergente";
  if (status === "sugerido") return "Sugerido";
  if (status === "conciliado_divergente") return "Conciliado c/ diferença";
  return "Aberto";
}

function sameCarteira(left: any, right: any) {
  return !left?.carteira_id || !right?.carteira_id || left.carteira_id === right.carteira_id;
}

async function listAprendizados(supabase: Awaited<ReturnType<typeof createClient>>, carteiraId?: string) {
  try {
    let query = supabase
      .from("conciliacao_aprendizados")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (carteiraId && carteiraId !== "all") query = query.eq("carteira_id", carteiraId);

    const { data, error } = await query;
    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getConciliacaoContext(mes?: string, carteiraId?: string) {
  const supabase = await createClient();
  const ym = ymFromDate(mes);
  const inicio = firstDay(ym);
  const fim = lastDay(ym);

  let movQuery = supabase
    .from("movimentacoes")
    .select("*, categorias(nome), centros_custo(nome), contas_financeiras(nome,banco)")
    .eq("tipo", "saida")
    .not("status_conciliacao", "in", "(conciliado,conciliado_divergente,desconsiderado)")
    .is("excluido_em", null)
    .gte("data", inicio)
    .lte("data", fim)
    .order("data", { ascending: true });

  // Base restrita para sugestão automática: competência selecionada.
  let contasSugestaoQuery = supabase
    .from("contas_pagar")
    .select("*, categorias(nome), centros_custo(nome), pessoas(nome)")
    .not("status", "in", "(pago,conciliado,cancelado)")
    .gte("vencimento", inicio)
    .lte("vencimento", fim)
    .order("vencimento", { ascending: true });

  // Base ampla para conciliação manual: todas as contas abertas da carteira, sem trava de competência.
  let contasManuaisQuery = supabase
    .from("contas_pagar")
    .select("*, categorias(nome), centros_custo(nome), pessoas(nome)")
    .not("status", "in", "(pago,conciliado,cancelado)")
    .order("vencimento", { ascending: true })
    .limit(300);

  let conciliadasQuery = supabase
    .from("movimentacoes")
    .select("*, categorias(nome), centros_custo(nome), contas_pagar!movimentacoes_conta_pagar_id_fkey(id,descricao,fornecedor,valor,vencimento,status,diferenca_conciliacao)")
    .eq("tipo", "saida")
    .in("status_conciliacao", ["conciliado", "conciliado_divergente"])
    .is("excluido_em", null)
    .gte("data", inicio)
    .lte("data", fim)
    .order("conciliado_em", { ascending: false });

  if (carteiraId && carteiraId !== "all") {
    movQuery = movQuery.eq("carteira_id", carteiraId);
    contasSugestaoQuery = contasSugestaoQuery.eq("carteira_id", carteiraId);
    contasManuaisQuery = contasManuaisQuery.eq("carteira_id", carteiraId);
    conciliadasQuery = conciliadasQuery.eq("carteira_id", carteiraId);
  }

  const [movRes, contasSugestaoRes, contasManuaisRes, conciliadasRes, aprendizados] = await Promise.all([
    movQuery,
    contasSugestaoQuery,
    contasManuaisQuery,
    conciliadasQuery,
    listAprendizados(supabase, carteiraId),
  ]);

  if (movRes.error) throw new Error(movRes.error.message);
  if (contasSugestaoRes.error) throw new Error(contasSugestaoRes.error.message);
  if (contasManuaisRes.error) throw new Error(contasManuaisRes.error.message);
  if (conciliadasRes.error) throw new Error(conciliadasRes.error.message);

  const contasSugestao = contasSugestaoRes.data || [];
  const contasManuais = contasManuaisRes.data || [];
  const movimentacoes = movRes.data || [];

  const sugestoes = movimentacoes.map((mov: any) => {
    const candidatos = contasSugestao
      .filter((conta: any) => sameCarteira(mov, conta))
      .map((conta: any) => ({ conta, ...score(mov, conta) }))
      .sort((a: any, b: any) => b.score - a.score || a.diferencaAbs - b.diferencaAbs || a.dias - b.dias);

    const manualOptions = contasManuais
      .filter((conta: any) => sameCarteira(mov, conta))
      .map((conta: any) => ({ conta, ...score(mov, conta) }))
      .sort((a: any, b: any) => b.score - a.score || a.diferencaAbs - b.diferencaAbs || a.dias - b.dias);

    const aprendizadosDaMovimentacao = aprendizados
      .filter((item: any) => sameCarteira(mov, item))
      .map((item: any) => ({ ...item, score: aprendizadoScore(mov, item) }))
      .filter((item: any) => item.score >= 15)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 3);

    const melhor = candidatos[0];

    return {
      movimentacao: { ...mov, status_label: badgeStatus(mov.status_conciliacao) },
      candidato: melhor?.score >= SUGESTAO_MINIMA ? melhor.conta : null,
      score: melhor?.score || 0,
      diferenca: melhor?.diferenca || 0,
      diferencaAbs: melhor?.diferencaAbs || 0,
      arredondamento: Boolean(melhor?.arredondamento),
      forte: Boolean(melhor?.forte),
      dias: melhor?.dias || 999,
      motivos: melhor?.reasons || [],
      candidatos: candidatos.slice(0, 10),
      manualOptions,
      aprendizados: aprendizadosDaMovimentacao,
    };
  });

  const conciliadas = conciliadasRes.data || [];
  const valorAbertoExtrato = movimentacoes.reduce((acc: number, mov: any) => acc + Math.abs(Number(mov.valor || 0)), 0);
  const valorAbertoContasSugestao = contasSugestao.reduce((acc: number, conta: any) => acc + Math.abs(Number(conta.valor || 0)), 0);
  const valorAbertoContasManual = contasManuais.reduce((acc: number, conta: any) => acc + Math.abs(Number(conta.valor || 0)), 0);
  const valorConciliado = conciliadas.reduce((acc: number, mov: any) => acc + Math.abs(Number(mov.valor_conciliado || mov.valor || 0)), 0);
  const diferencaAberta = Number((valorAbertoExtrato - valorAbertoContasSugestao).toFixed(2));
  const diferencaConfirmada = conciliadas.reduce((acc: number, mov: any) => acc + Math.abs(Number(mov.divergencia_conciliacao || 0)), 0);

  return {
    mes: ym,
    inicio,
    fim,
    movimentacoes,
    contas: contasSugestao,
    contasSugestao,
    contasManuais,
    sugestoes,
    conciliadas,
    regras: {
      toleranciaArredondamento: TOLERANCIA_ARREDONDAMENTO,
      sugestaoMinima: SUGESTAO_MINIMA,
      sugestaoForte: SUGESTAO_FORTE,
    },
    resumo: {
      movimentosAbertos: movimentacoes.length,
      contasAbertas: contasSugestao.length,
      contasManuaisAbertas: contasManuais.length,
      sugestoes: sugestoes.filter((s: any) => s.candidato).length,
      sugestoesFortes: sugestoes.filter((s: any) => s.candidato && s.forte).length,
      arredondamentos: sugestoes.filter((s: any) => s.candidato && s.arredondamento).length,
      divergentes: movimentacoes.filter((m: any) => m.status_conciliacao === "divergente").length,
      aprendizados: aprendizados.length,
      valorAbertoExtrato,
      valorAbertoContas: valorAbertoContasSugestao,
      valorAbertoContasManual,
      diferencaAberta,
      valorConciliado,
      diferencaConfirmada,
      conciliadas: conciliadas.length,
    },
  };
}
