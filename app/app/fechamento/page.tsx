import Link from "next/link";
import { PageHead } from "@/components/app-shell";
import { LockNotice, MonthStatusBadge, MonthSwitcher, StatCard } from "@/components/cards";
import { currency, qs, validarFechamentoReal } from "@/features/dashboard/queries";
import { aprovarReaberturaMes, fecharMes, iniciarFechamento, registrarAjusteFechamento, solicitarReaberturaMes } from "@/features/fechamento/actions";

export default async function FechamentoPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const data = await validarFechamentoReal(mes, carteira);
  const { ctx, summary, checklist, meses, fechamentoCarteira } = data as any;
  const linkQs = qs(carteira, ctx.key);
  const carteiraSelecionada = carteira && carteira !== "all";
  const saldoConferido = Number(ctx.mesFinanceiro.saldo_inicial || 0) + summary.entradas - summary.saidas;
  const snapshotSaldo = Number(fechamentoCarteira?.saldo_final ?? ctx.mesFinanceiro?.saldo_final ?? saldoConferido);
  const bloqueios = [
    ["Transações/contas sem categoria", checklist.semCategoria, true],
    ["Itens sem centro de custo", checklist.semCentroCusto, true],
    ["Divergências", checklist.divergencias, true],
    ["Comprovantes pendentes", checklist.comprovantesPendentes, true],
    ["Não conciliados", checklist.naoConciliados, false],
  ] as const;
  const bloqueiosFortes = bloqueios.filter(([, value, hard]) => hard && value > 0).reduce((a, [, value]) => a + value, 0);
  const pendenciasTotais = bloqueios.reduce((a, [, v]) => a + v, 0);
  const progress = Math.max(0, Math.round(((bloqueios.length - bloqueios.filter(([, v]) => v > 0).length) / bloqueios.length) * 100));
  const statusLabel = ctx.status === "fechado" ? "Snapshot congelado" : ctx.status === "reabertura_solicitada" ? "Aguardando reabertura" : ctx.status === "em_fechamento" ? "Em revisão" : "Aberto";

  return <>
    <PageHead eyebrow="Fechamento mensal" title="Fechamento financeiro auditável" description={`Controle de ${ctx.label}: snapshot, travas por competência, checklist e reabertura controlada.`}>
      <MonthStatusBadge status={ctx.status} />
    </PageHead>
    <MonthSwitcher carteira={carteira} active={ctx.key} meses={meses} />
    <div style={{ height: 12 }} />
    {!carteiraSelecionada ? <div className="notice warning">Selecione uma carteira para fechar, reabrir ou travar a competência. A visão “todas” continua disponível apenas para conferência gerencial.</div> : null}
    <LockNotice locked={ctx.locked} />
    <div style={{ height: 14 }} />

    <section className="grid-4">
      <StatCard label="Saldo inicial" value={currency(ctx.mesFinanceiro.saldo_inicial)} detail={statusLabel} />
      <StatCard label="Entradas" value={currency(ctx.locked ? fechamentoCarteira?.entradas ?? summary.entradas : summary.entradas)} tone="success" />
      <StatCard label="Saídas" value={currency(ctx.locked ? fechamentoCarteira?.saidas ?? summary.saidas : summary.saidas)} tone="danger" />
      <StatCard label={ctx.locked ? "Saldo final fechado" : "Saldo conferido"} value={currency(snapshotSaldo)} detail={`${progress}% pronto`} tone={bloqueiosFortes === 0 ? "success" : "warning"} />
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="card soft stack">
        <div className="row"><h2>Checklist de fechamento</h2><span className={bloqueiosFortes === 0 ? "badge success" : "badge warning"}>{bloqueiosFortes === 0 ? "Pronto para fechar" : `${bloqueiosFortes} bloqueios`}</span></div>
        <div className="progress"><span style={{ width: `${progress}%` }} /></div>
        <div className="grid-2">
          {bloqueios.map(([label, value, hard]) => (
            <div className="item" key={label}>
              <div className="row"><span className="card-title">{label}</span><span className={value === 0 ? "badge success" : hard ? "badge danger" : "badge warning"}>{value}</span></div>
              <p className="muted">{value === 0 ? "Sem pendência nessa regra." : hard ? "Bloqueia o fechamento até revisão." : "Pode fechar com ressalva, mas aparece no histórico."}</p>
            </div>
          ))}
        </div>
      </div>

      <aside className="stack">
        <div className="card accent stack">
          <div className="card-title">Ação da competência</div>
          {ctx.locked ? (
            <form action={solicitarReaberturaMes} className="stack">
              <input type="hidden" name="mes" value={ctx.key} />
              <input type="hidden" name="carteira_id" value={carteira} />
              <textarea className="input" name="motivo" placeholder="Motivo obrigatório para reabertura" />
              <button className="button secondary" type="submit" disabled={!carteiraSelecionada}>Solicitar reabertura</button>
            </form>
          ) : ctx.status === "reabertura_solicitada" ? (
            <form action={aprovarReaberturaMes} className="stack">
              <input type="hidden" name="mes" value={ctx.key} />
              <input type="hidden" name="carteira_id" value={carteira} />
              <textarea className="input" name="motivo" placeholder="Motivo/observação da aprovação" defaultValue={fechamentoCarteira?.reabertura_motivo || ""} />
              <button className="button" type="submit" disabled={!carteiraSelecionada}>Aprovar reabertura</button>
            </form>
          ) : ctx.status === "aberto" ? (
            <form action={iniciarFechamento} className="stack">
              <input type="hidden" name="mes" value={ctx.key} />
              <input type="hidden" name="carteira_id" value={carteira} />
              <button className="button" type="submit" disabled={!carteiraSelecionada}>Iniciar fechamento</button>
            </form>
          ) : (
            <form action={fecharMes} className="stack">
              <input type="hidden" name="mes" value={ctx.key} />
              <input type="hidden" name="carteira_id" value={carteira} />
              <textarea className="input" name="observacoes" placeholder="Observações do fechamento" />
              <button className="button" type="submit" disabled={!carteiraSelecionada || bloqueiosFortes > 0}>Fechar e congelar mês</button>
              {pendenciasTotais > 0 ? <p className="input-note">Pendências não bloqueantes ficam salvas no checklist do snapshot.</p> : null}
            </form>
          )}
          <Link className="button secondary" href={`/app/conciliacao${linkQs}`}>Resolver conciliação</Link>
          <Link className="button secondary" href={`/app/movimentacoes${linkQs}`}>Revisar movimentações</Link>
        </div>

        <form action={registrarAjusteFechamento} className="card stack">
          <div className="card-title">Ajuste controlado</div>
          <input type="hidden" name="mes" value={ctx.key} />
          <input type="hidden" name="carteira_id" value={carteira} />
          <input className="input" name="descricao" placeholder="Descrição do ajuste" />
          <input className="input" name="valor" placeholder="Valor" />
          <textarea className="input" name="motivo" placeholder="Motivo obrigatório" />
          <button className="button secondary" type="submit" disabled={!carteiraSelecionada || ctx.locked}>Registrar ajuste</button>
          <p className="input-note">Ajuste é auditado e fica bloqueado após o fechamento.</p>
        </form>

        {ctx.locked ? (
          <div className="card stack">
            <div className="card-title">Snapshot salvo</div>
            <p className="muted">Movimentos: {fechamentoCarteira?.total_movimentos ?? data.movimentacoes.length}</p>
            <p className="muted">Conciliados: {fechamentoCarteira?.total_conciliados ?? 0}</p>
            <p className="muted">Sem categoria no fechamento: {fechamentoCarteira?.total_sem_categoria ?? 0}</p>
          </div>
        ) : null}
      </aside>
    </section>
  </>;
}
