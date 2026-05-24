import { PageHead } from "@/components/app-shell";
import { criarRecorrencia, alternarRecorrencia, gerarContasRecorrentes } from "@/features/recorrencias/actions";
import { currency, getRecorrenciasContext } from "@/features/recorrencias/queries";

export default async function RecPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const ctx = await getRecorrenciasContext(mes, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";

  return <>
    <PageHead eyebrow="Engine" title="Recorrências" description="Motor real para gerar contas previstas a partir de assinaturas, parcelas, contratos e padrões fixos." />
    <section className="grid-3">
      <div className="card stat"><span className="stat-label">Ativas</span><span className="big">{ctx.resumo.ativas}</span></div>
      <div className="card stat"><span className="stat-label">Valor mensal</span><span className="big">{currency(ctx.resumo.totalMensal)}</span></div>
      <div className="card stat"><span className="stat-label">Competência</span><span className="big">{ctx.ym}</span></div>
    </section>
    <div style={{height:14}} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="section-label">Recorrências cadastradas</div>
        <div className="grid-2">
          {ctx.recorrencias.length === 0 ? <div className="card soft stack"><div className="card-title">Nenhuma recorrência ativa</div><p className="muted">Cadastre uma despesa fixa ou gere a base a partir das planilhas.</p></div> : ctx.recorrencias.map((r: any) => <div className="item stack" key={r.id}>
            <div className="row"><span className="card-title">{r.descricao}</span><span className={r.ativo ? "badge success" : "badge"}>{r.ativo ? "ativa" : "inativa"}</span></div>
            <p className="muted">{r.carteiras?.nome || "Carteira"} • vencimento dia {r.dia_vencimento || 10} • {r.tipo || "mensal"}</p>
            <div className="row"><span className="value">{currency(r.valor)}</span><span className={ctx.geradas.has(r.id) ? "badge success" : "badge warning"}>{ctx.geradas.has(r.id) ? "gerada no mês" : "não gerada"}</span></div>
            <form action={alternarRecorrencia}><input type="hidden" name="id" value={r.id}/><input type="hidden" name="ativo" value={String(!r.ativo)}/><button className="button secondary" type="submit">{r.ativo ? "Desativar" : "Ativar"}</button></form>
          </div>)}
        </div>
      </div>
      <aside className="stack">
        <form action={gerarContasRecorrentes} className="card accent stack">
          <div className="card-title">Gerar contas do mês</div>
          <input type="hidden" name="mes" value={ctx.ym}/>
          <select className="select" name="carteira_id" defaultValue={carteira !== "all" ? carteira : ""}><option value="">Todas as carteiras</option>{ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          <button className="button" type="submit">Gerar recorrências</button>
        </form>
        <form action={criarRecorrencia} className="card accent stack">
          <div className="card-title">Nova recorrência</div>
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required><option value="" disabled>Carteira</option>{ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          <input className="input" name="descricao" placeholder="Descrição / fornecedor" required/>
          <div className="form-grid"><input className="input" name="valor" placeholder="Valor" required/><input className="input" name="dia_vencimento" type="number" min="1" max="31" defaultValue="10"/></div>
          <select className="select" name="tipo" defaultValue="mensal"><option value="mensal">Mensal</option><option value="quinzenal">Quinzenal</option><option value="anual">Anual</option></select>
          <button className="button" type="submit">Salvar recorrência</button>
        </form>
      </aside>
    </section>
  </>;
}
