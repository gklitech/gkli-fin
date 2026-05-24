import Link from "next/link";
import { PageHead } from "@/components/app-shell";
import { MonthStatusBadge, MonthSwitcher } from "@/components/cards";
import { criarPreviewImportacaoOrcamento } from "@/features/orcamento-importacao/actions";
import { getImportacaoOrcamentoFormContext } from "@/features/orcamento-importacao/queries";
import { getDashboardContext, qs } from "@/features/dashboard/queries";

export default async function ImportarOrcamentoPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const dash = await getDashboardContext(mes, carteira);
  const ctx = await getImportacaoOrcamentoFormContext(dash.ctx.key, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";

  return <>
    <PageHead eyebrow="Planejamento" title="Importar previsão orçamentária" description="Submódulo de orçamento para carregar previsão mensal por categoria e centro de custo.">
      <MonthStatusBadge status={dash.ctx.status} />
    </PageHead>
    <MonthSwitcher carteira={carteira} active={dash.ctx.key} meses={dash.meses} />
    <div style={{ height: 14 }} />

    <section className="layout-dashboard">
      <div className="stack">
        <form action={criarPreviewImportacaoOrcamento} className="card accent stack">
          <div className="row">
            <div>
              <div className="card-title">Nova importação</div>
              <p className="muted">Use o modelo padrão em XLSX ou CSV. A confirmação só acontece depois do preview.</p>
            </div>
            <a className="button secondary" href="/templates/gkli_fin_modelo_importacao_orcamento.xlsx" download>Baixar XLSX</a>
          </div>

          <input type="hidden" name="mes" value={ctx.mes} />
          <div className="form-grid">
            <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required disabled={dash.ctx.locked}>
              <option value="" disabled>Carteira</option>
              {ctx.carteiras.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
            <select className="select" name="modo" defaultValue="mesclar" disabled={dash.ctx.locked}>
              <option value="mesclar">Mesclar com orçamento existente</option>
              <option value="atualizar">Atualizar itens existentes</option>
              <option value="substituir">Substituir competência</option>
            </select>
          </div>

          <input className="input" type="file" name="arquivo" accept=".csv,.xlsx,.xls" required disabled={dash.ctx.locked} />
          <button className="button" type="submit" disabled={dash.ctx.locked}>Gerar preview</button>
          <p className="input-note">Competência fechada não aceita importação. Para corrigir mês fechado, use reabertura controlada.</p>
        </form>

        <div className="card stack">
          <div className="card-title">Como preencher a planilha</div>
          <div className="grid-2">
            <div className="soft-card"><strong>competencia</strong><p className="muted">Formato AAAA-MM, exemplo: 2026-06.</p></div>
            <div className="soft-card"><strong>tipo</strong><p className="muted">Use despesa ou receita.</p></div>
            <div className="soft-card"><strong>categoria</strong><p className="muted">Precisa existir no cadastro da carteira.</p></div>
            <div className="soft-card"><strong>centro</strong><p className="muted">Opcional, mas se informado precisa existir.</p></div>
          </div>
        </div>
      </div>

      <aside className="stack">
        <div className="card stack">
          <div className="card-title">Ações rápidas</div>
          <a className="button secondary" href="/templates/gkli_fin_modelo_importacao_orcamento.xlsx" download>Baixar planilha padrão</a>
          <a className="button ghost" href="/templates/gkli_fin_modelo_importacao_orcamento.csv" download>Baixar CSV padrão</a>
          <Link className="button ghost" href={`/app/orcamento${qs(carteira, ctx.mes)}`}>Voltar ao orçamento</Link>
        </div>

        <div className="card stack">
          <div className="card-title">Últimas importações</div>
          {ctx.recentes.length ? ctx.recentes.map((imp: any) => (
            <Link key={imp.id} className="list-row" href={`/app/orcamento/importar/${imp.id}`}>
              <span>{imp.nome_arquivo}</span>
              <span className="badge">{imp.status}</span>
            </Link>
          )) : <p className="muted">Nenhuma importação orçamentária registrada.</p>}
        </div>
      </aside>
    </section>
  </>;
}
