import Link from "next/link";
import { PageHead } from "@/components/app-shell";
import { LockNotice, MonthStatusBadge, MonthSwitcher, PayableCard, StatCard } from "@/components/cards";
import { currency, getDashboardContext, qs, validarFechamentoReal } from "@/features/dashboard/queries";

export default async function CockpitPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const data = await validarFechamentoReal(mes, carteira);
  const { ctx, summary, contasPagar, movimentacoes, meses, checklist } = data;
  const linkQs = qs(carteira, ctx.key);
  const hojeIso = new Date().toISOString().slice(0, 10);
  const vencidos = contasPagar.filter((p: any) => !["pago", "conciliado", "cancelado"].includes(p.status) && p.vencimento < hojeIso);
  const hoje = contasPagar.filter((p: any) => p.vencimento === hojeIso);
  const recentes = movimentacoes.slice(0, 5);

  return <>
    <PageHead eyebrow="Cockpit operacional" title="Seu dia financeiro em cards" description={`Competência de ${ctx.label}. A visão gerencial usa competência; o caixa usa a liquidação real.`}>
      <MonthStatusBadge status={ctx.status} />
    </PageHead>

    <MonthSwitcher carteira={carteira} active={ctx.key} meses={meses} />
    <div style={{ height: 12 }} />
    <LockNotice locked={ctx.locked} />
    <div style={{ height: 14 }} />

    <section className="grid-2">
      <div className="card hero stack">
        <span className="stat-label">Saldo projetado</span>
        <span className="big">{currency(summary.saldoProjetado)}</span>
        <p className="muted">Saldo inicial + realizado no extrato − contas abertas da competência.</p>
        <div className="quick-grid">
          <Link className="button ghost" href={`/app/pagar${linkQs}`}>Contas a pagar</Link>
          <Link className="button ghost" href={`/app/conciliacao${linkQs}`}>Conciliar extrato</Link>
        </div>
      </div>
      <div className="grid-2">
        <StatCard label="Entradas realizadas" value={currency(summary.entradas)} tone="success" />
        <StatCard label="Saídas realizadas" value={currency(summary.saidas)} tone="danger" />
        <StatCard label="Contas abertas" value={currency(summary.contasAbertas)} tone={summary.contasAbertas > 0 ? "warning" : "success"} />
        <StatCard label="Previsto no orçamento" value={currency(summary.previsto)} detail={`realizado ${currency(summary.realizado)}`} />
      </div>
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="row">
          <div className="section-label">Prioridades operacionais</div>
          <Link className="badge" href={`/app/fechamento${linkQs}`}>{checklist.aprovado ? "pronto para fechar" : "fechamento com pendências"}</Link>
        </div>
        <div className="grid-2">
          <div className="card accent stack">
            <div className="row"><span className="card-title">Vencidas</span><span className={vencidos.length ? "badge danger" : "badge success"}>{vencidos.length}</span></div>
            {vencidos.slice(0, 4).map((p: any) => <PayableCard key={p.id} item={{ descricao: p.descricao, fornecedor: p.fornecedor, valor: Number(p.valor || 0), vencimento: p.vencimento, categoria: p.categorias?.nome, centro: p.centros_custo?.nome, status: p.status }} />)}
            {!vencidos.length ? <p className="muted">Nenhuma conta vencida na competência.</p> : null}
          </div>
          <div className="card accent stack">
            <div className="row"><span className="card-title">Vencem hoje</span><span className={hoje.length ? "badge warning" : "badge success"}>{hoje.length}</span></div>
            {hoje.slice(0, 4).map((p: any) => <PayableCard key={p.id} item={{ descricao: p.descricao, fornecedor: p.fornecedor, valor: Number(p.valor || 0), vencimento: p.vencimento, categoria: p.categorias?.nome, centro: p.centros_custo?.nome, status: p.status }} />)}
            {!hoje.length ? <p className="muted">Nada vencendo hoje.</p> : null}
          </div>
        </div>
      </div>

      <aside className="stack">
        <div className="card accent stack">
          <div className="card-title">Checklist de fechamento</div>
          <div className="kpi-line">
            <div className="row"><span className="muted">Sem categoria</span><span className={checklist.semCategoria ? "badge warning" : "badge success"}>{checklist.semCategoria}</span></div>
            <div className="row"><span className="muted">Sem centro</span><span className={checklist.semCentroCusto ? "badge warning" : "badge success"}>{checklist.semCentroCusto}</span></div>
            <div className="row"><span className="muted">Não conciliadas</span><span className={checklist.naoConciliados ? "badge warning" : "badge success"}>{checklist.naoConciliados}</span></div>
            <div className="row"><span className="muted">Divergências</span><span className={checklist.divergencias ? "badge danger" : "badge success"}>{checklist.divergencias}</span></div>
          </div>
          <Link className="button secondary" href={`/app/fechamento${linkQs}`}>Ir para fechamento</Link>
        </div>
        <div className="card stack">
          <div className="card-title">Movimentações recentes</div>
          {recentes.length ? recentes.map((m: any) => (
            <div className="row" key={m.id}>
              <span className="muted">{m.descricao}</span>
              <span className={m.tipo === "entrada" ? "badge success" : "badge danger"}>{currency(m.valor)}</span>
            </div>
          )) : <p className="muted">Sem movimentações importadas nesta competência.</p>}
        </div>
      </aside>
    </section>
  </>;
}
