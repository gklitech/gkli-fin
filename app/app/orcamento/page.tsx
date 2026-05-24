import { PageHead } from "@/components/app-shell";
import { LockNotice, MonthStatusBadge, MonthSwitcher, StatCard } from "@/components/cards";
import { criarItemOrcamento, gerarContasPagarDaPrevisao } from "@/features/orcamento/actions";
import { getOrcamentoContext } from "@/features/orcamento/queries";
import { currency, getDashboardContext, qs } from "@/features/dashboard/queries";

export default async function OrcamentoPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const dash = await getDashboardContext(mes, carteira);
  const ctx = await getOrcamentoContext(dash.ctx.key, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";
  const despesas = ctx.itensLegado.filter((i: any) => i.tipo === "despesa");
  const receitas = ctx.itensLegado.filter((i: any) => i.tipo === "receita");
  const itensVisiveis = ctx.itensLegado.length ? ctx.itensLegado : ctx.itensFinanceiros;

  return <>
    <PageHead eyebrow="Planejamento" title="Orçamento" description={`Previsto x realizado por categoria e centro de custo em ${dash.ctx.label}.`}>
      <MonthStatusBadge status={dash.ctx.status} />
    </PageHead>
    <MonthSwitcher carteira={carteira} active={dash.ctx.key} meses={dash.meses} />
    <div style={{ height: 12 }} />
    <LockNotice locked={dash.ctx.locked} />
    <div style={{ height: 14 }} />

    <section className="grid-4">
      <StatCard label="Previsto total" value={currency(ctx.resumo.previsto)} />
      <StatCard label="Realizado" value={currency(ctx.resumo.realizado)} />
      <StatCard label="Diferença" value={currency(ctx.resumo.diferenca)} tone={ctx.resumo.diferenca > 0 ? "warning" : "success"} />
      <StatCard label="Itens previstos" value={String(itensVisiveis.length)} />
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="section-label">Itens de orçamento</div>
        <div className="grid-2">
          {itensVisiveis.length ? itensVisiveis.map((item: any) => {
            const categoria = item.categorias?.nome || item.categorias_financeiras?.nome || "Sem categoria";
            const centro = item.centros_custo?.nome || "Sem centro";
            const valor = Number(item.valor_previsto || 0);
            const pct = ctx.resumo.previsto ? Math.min(100, Math.round((valor / ctx.resumo.previsto) * 100)) : 0;
            return <div className="card accent stack" key={item.id}>
              <div className="row"><span className="card-title">{categoria}</span><span className="badge">{currency(valor)}</span></div>
              <div className="progress"><span style={{ width: `${pct}%` }} /></div>
              <p className="muted">Centro: {centro}</p>
              <p className="muted">Tipo: {item.tipo || item.categorias_financeiras?.tipo || "despesa"}</p>
            </div>;
          }) : <div className="card soft"><p className="muted">Nenhum item previsto para esta competência. Cadastre ao lado ou gere a partir de uma planilha importada.</p></div>}
        </div>
      </div>

      <aside className="stack">
        <form action={criarItemOrcamento} className="card accent stack">
          <div className="card-title">Novo item previsto</div>
          <input type="hidden" name="mes" value={ctx.mes} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required disabled={dash.ctx.locked}>
            <option value="" disabled>Carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <div className="form-grid">
            <select className="select" name="categoria_id" defaultValue="" disabled={dash.ctx.locked}>
              <option value="">Categoria</option>
              {ctx.categorias.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
            </select>
            <select className="select" name="centro_id" defaultValue="" disabled={dash.ctx.locked}>
              <option value="">Centro</option>
              {ctx.centros.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div className="form-grid">
            <select className="select" name="tipo" defaultValue="despesa" disabled={dash.ctx.locked}>
              <option value="despesa">Despesa</option>
              <option value="receita">Receita</option>
            </select>
            <input className="input" name="valor_previsto" placeholder="Valor previsto" disabled={dash.ctx.locked} required />
          </div>
          <button className="button" type="submit" disabled={dash.ctx.locked}>Salvar previsão</button>
          <p className="input-note">Orçamento pertence à competência. Mês fechado só aceita ajuste controlado.</p>
        </form>

        <div className="card accent stack">
          <div className="card-title">Importação orçamentária</div>
          <p className="muted">Carregue uma planilha padrão XLSX/CSV, gere preview e confirme a previsão da competência.</p>
          <a className="button secondary" href={`/app/orcamento/importar${qs(carteira, ctx.mes)}`}>Importar orçamento</a>
          <a className="button ghost" href="/templates/gkli_fin_modelo_importacao_orcamento.xlsx" download>Baixar planilha padrão</a>
        </div>

        <form action={gerarContasPagarDaPrevisao} className="card accent stack">
          <div className="card-title">Virar base do contas a pagar</div>
          <p className="muted">Gera contas previstas para as despesas do orçamento. Não duplica itens já gerados.</p>
          <input type="hidden" name="mes" value={ctx.mes} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required disabled={dash.ctx.locked}>
            <option value="" disabled>Carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <input className="input" type="date" name="vencimento" defaultValue={`${ctx.mes}-10`} disabled={dash.ctx.locked} />
          <button className="button secondary" type="submit" disabled={dash.ctx.locked}>Gerar contas previstas</button>
        </form>

        <div className="card stack">
          <div className="card-title">Resumo rápido</div>
          <p className="muted">Despesas legadas: {despesas.length}</p>
          <p className="muted">Receitas legadas: {receitas.length}</p>
          <p className="muted">Link operacional: <a className="badge" href={`/app/pagar${qs(carteira, ctx.mes)}`}>contas a pagar</a></p>
        </div>
      </aside>
    </section>
  </>;
}
