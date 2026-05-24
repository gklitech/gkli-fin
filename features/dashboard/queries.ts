import { createClient } from "@/lib/supabase/server";
import { ymFromDate, firstDay, lastDay } from "@/features/contas-pagar/queries";

export type StatusMes = "aberto" | "em_fechamento" | "fechado" | "reabertura_solicitada";
export type MonthContext = {
  ano: number;
  mes: number;
  key: string;
  label: string;
  status: StatusMes;
  locked: boolean;
  mesFinanceiro: any;
};

export function currency(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function monthKey(ano: number, mes: number) {
  return `${ano}-${String(mes).padStart(2, "0")}`;
}

export function qs(carteira: string, mes: string) {
  const params = new URLSearchParams();
  if (carteira && carteira !== "all") params.set("carteira", carteira);
  if (mes) params.set("mes", mes);
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function statusLabel(status: StatusMes) {
  const map: Record<StatusMes, string> = { aberto: "Aberto", em_fechamento: "Em fechamento", fechado: "Fechado", reabertura_solicitada: "Reabertura solicitada" };
  return map[status] || "Aberto";
}

export function statusTone(status: StatusMes) {
  if (status === "fechado") return "success";
  if (status === "em_fechamento" || status === "reabertura_solicitada") return "warning";
  return undefined;
}

export function buildMonthOptions(activeYm: string, rows: any[] = []) {
  const map = new Map<string, any>();
  const [activeAno, activeMes] = activeYm.split("-").map(Number);
  for (let offset = -2; offset <= 2; offset++) {
    const date = new Date(Date.UTC(activeAno, activeMes - 1 + offset, 1));
    const ano = date.getUTCFullYear();
    const mes = date.getUTCMonth() + 1;
    map.set(monthKey(ano, mes), { id: monthKey(ano, mes), ano, mes, status: "aberto" });
  }
  for (const row of rows || []) {
    if (row?.ano && row?.mes) map.set(monthKey(row.ano, row.mes), row);
  }
  return Array.from(map.values()).sort((a, b) => monthKey(a.ano, a.mes).localeCompare(monthKey(b.ano, b.mes)));
}

export async function getMonthContext(mes?: string): Promise<MonthContext> {
  const supabase = await createClient();
  const key = ymFromDate(mes);
  const [ano, mesNum] = key.split("-").map(Number);
  const { data, error } = await supabase
    .from("meses_financeiros")
    .select("*")
    .eq("ano", ano)
    .eq("mes", mesNum)
    .maybeSingle();

  if (error) throw new Error(error.message);

  const mesFinanceiro = data || { id: key, ano, mes: mesNum, status: "aberto", saldo_inicial: 0, data_abertura: `${key}-01` };
  const status = (mesFinanceiro.status || "aberto") as StatusMes;

  return {
    ano,
    mes: mesNum,
    key,
    mesFinanceiro,
    status,
    locked: status === "fechado",
    label: new Date(Date.UTC(ano, mesNum - 1, 1)).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }),
  };
}

async function getFechamentoCarteiraStatus(carteiraId: string, ym: string) {
  if (!carteiraId || carteiraId === "all") return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fechamentos_mensais")
    .select("*")
    .eq("carteira_id", carteiraId)
    .eq("competencia", `${ym}-01`)
    .maybeSingle();

  if (error) {
    if (String(error.message || "").includes("fechamentos_mensais")) return null;
    throw new Error(error.message);
  }
  return data || null;
}

export async function getDashboardContext(mes?: string, carteiraId = "all") {
  const supabase = await createClient();
  const ctx = await getMonthContext(mes);
  const fechamentoCarteira = await getFechamentoCarteiraStatus(carteiraId, ctx.key);
  if (fechamentoCarteira?.status) {
    ctx.status = fechamentoCarteira.status as StatusMes;
    ctx.locked = fechamentoCarteira.status === "fechado";
    ctx.mesFinanceiro = { ...ctx.mesFinanceiro, ...fechamentoCarteira };
  }
  const inicio = firstDay(ctx.key);
  const fim = lastDay(ctx.key);

  const mesesQuery = supabase.from("meses_financeiros").select("*").order("ano", { ascending: true }).order("mes", { ascending: true });

  let contasQuery = supabase
    .from("contas_pagar")
    .select("*, categorias(nome), centros_custo(nome)")
    .gte("competencia", inicio)
    .lte("competencia", fim)
    .order("vencimento", { ascending: true });

  let movQuery = supabase
    .from("movimentacoes")
    .select("*, categorias(nome), centros_custo(nome)")
    .gte("data", inicio)
    .lte("data", fim)
    .is("excluido_em", null)
    .order("data", { ascending: false });

  let orcQuery = supabase
    .from("orcamentos")
    .select("id,carteira_id,ano,mes,orcamento_itens(id,tipo,valor_previsto,categorias(nome),centros_custo(nome))")
    .eq("ano", ctx.ano)
    .eq("mes", ctx.mes);

  let orcFinQuery = supabase
    .from("orcamentos_financeiros")
    .select("*, categorias_financeiras(nome), centros_custo(nome)")
    .eq("ano", ctx.ano)
    .eq("mes", ctx.mes);

  if (carteiraId && carteiraId !== "all") {
    contasQuery = contasQuery.eq("carteira_id", carteiraId);
    movQuery = movQuery.eq("carteira_id", carteiraId);
    orcQuery = orcQuery.eq("carteira_id", carteiraId);
    orcFinQuery = orcFinQuery.eq("carteira_id", carteiraId);
  }

  const [mesesRes, contasRes, movRes, orcRes, orcFinRes] = await Promise.all([mesesQuery, contasQuery, movQuery, orcQuery, orcFinQuery]);
  for (const res of [mesesRes, contasRes, movRes, orcRes, orcFinRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  const contasPagar = contasRes.data || [];
  const movimentacoes = movRes.data || [];
  const orcamentoItens = (orcRes.data || []).flatMap((orc: any) => (orc.orcamento_itens || []).map((item: any) => ({ ...item, carteira_id: orc.carteira_id })));
  const orcamentosFinanceiros = orcFinRes.data || [];

  const entradas = movimentacoes.filter((m: any) => m.tipo === "entrada" || Number(m.valor) > 0).reduce((a: number, m: any) => a + Math.abs(Number(m.valor || 0)), 0);
  const saidas = movimentacoes.filter((m: any) => m.tipo === "saida" || Number(m.valor) < 0).reduce((a: number, m: any) => a + Math.abs(Number(m.valor || 0)), 0);
  const saldoRealizado = entradas - saidas;
  const contasAbertas = contasPagar.filter((p: any) => !["pago", "conciliado", "cancelado"].includes(p.status)).reduce((a: number, p: any) => a + Number(p.valor || 0), 0);
  const contasPagas = contasPagar.filter((p: any) => ["pago", "conciliado"].includes(p.status)).reduce((a: number, p: any) => a + Number(p.valor_pago || p.valor || 0), 0);
  const folha = contasPagar.filter((p: any) => p.tipo_origem === "folha" || p.tipo_folha).reduce((a: number, p: any) => a + Number(p.valor || 0), 0);
  const previstoLegado = orcamentoItens.reduce((a: number, item: any) => a + Number(item.valor_previsto || 0), 0);
  const previstoFinanceiro = orcamentosFinanceiros.reduce((a: number, item: any) => a + Number(item.valor_previsto || 0), 0);
  const previsto = previstoLegado || previstoFinanceiro;
  const saldoProjetado = Number(ctx.mesFinanceiro.saldo_inicial || 0) + saldoRealizado - contasAbertas;

  return {
    ctx,
    fechamentoCarteira,
    meses: buildMonthOptions(ctx.key, mesesRes.data || []),
    contasPagar,
    movimentacoes,
    orcamentoItens,
    orcamentosFinanceiros,
    summary: { entradas, saidas, saldoRealizado, contasAbertas, contasPagas, folha, previsto, realizado: saidas, saldoProjetado },
  };
}

export async function validarFechamentoReal(mes?: string, carteiraId = "all") {
  const data = await getDashboardContext(mes, carteiraId);
  const semCategoriaMov = data.movimentacoes.filter((m: any) => !m.categoria_id).length;
  const semCategoriaContas = data.contasPagar.filter((p: any) => !p.categoria_id).length;
  const semCentroMov = data.movimentacoes.filter((m: any) => !m.centro_id).length;
  const semCentroContas = data.contasPagar.filter((p: any) => !p.centro_id).length;
  const divergencias = data.movimentacoes.filter((m: any) => m.status_conciliacao === "divergente").length;
  const naoConciliados = data.movimentacoes.filter((m: any) => m.tipo === "saida" && m.status_conciliacao !== "conciliado").length;
  const comprovantesPendentes = data.contasPagar.filter((p: any) => p.status === "pago" && p.comprovante_status === "pendente").length;
  const abertas = data.contasPagar.filter((p: any) => !["pago", "conciliado", "cancelado"].includes(p.status)).length;
  const total = semCategoriaMov + semCategoriaContas + semCentroMov + semCentroContas + divergencias + naoConciliados + comprovantesPendentes;
  return {
    ...data,
    checklist: {
      semCategoria: semCategoriaMov + semCategoriaContas,
      semCentroCusto: semCentroMov + semCentroContas,
      divergencias,
      naoConciliados,
      comprovantesPendentes,
      abertas,
      aprovado: total === 0,
    },
  };
}
