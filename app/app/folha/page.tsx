import { PageHead } from "@/components/app-shell";
import { gerarContasPagarFolha } from "@/features/folha/actions";
import { currency, getContasPagarContext } from "@/features/contas-pagar/queries";

export default async function FolhaPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const ctx = await getContasPagarContext(mes, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";
  const folhaGerada = ctx.contasPagar.filter((x: any) => x.tipo_origem === "folha" || x.tipo_folha);
  const totalPessoas = ctx.pessoas.reduce((acc: number, p: any) => acc + Number(p.salario_base || 0) + Number(p.valor_vt || 0) + Number(p.valor_adiantamento || 0) + Number(p.valor_comissao || 0) + Number(p.valor_honorarios_participacao || 0), 0);

  return <>
    <PageHead eyebrow="Folha" title="Pessoal e eventos de pagamento" description="Gera contas a pagar separadas por VT, adiantamento, comissão, salário e participação em honorários." />

    <section className="grid-4">
      <div className="card stat"><span className="stat-label">Pessoas ativas</span><span className="big">{ctx.pessoas.length}</span></div>
      <div className="card stat"><span className="stat-label">Base cadastrada</span><span className="big">{currency(totalPessoas)}</span></div>
      <div className="card stat"><span className="stat-label">Eventos gerados</span><span className="big">{folhaGerada.length}</span></div>
      <div className="card stat"><span className="stat-label">Competência</span><span className="big">{ctx.mes}</span></div>
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="section-label">Pessoas</div>
        <div className="grid-2">
          {ctx.pessoas.length ? ctx.pessoas.map((p: any) => (
            <article className="item stack" key={p.id}>
              <div className="item-main">
                <div><div className="card-title">{p.nome}</div><div className="muted">{p.tipo || "funcionário"}</div></div>
                <span className="badge">{currency(Number(p.salario_base || 0) + Number(p.valor_vt || 0) + Number(p.valor_adiantamento || 0) + Number(p.valor_comissao || 0) + Number(p.valor_honorarios_participacao || 0))}</span>
              </div>
              <div className="chips">
                <span className="chip">salário {currency(p.salario_base)}</span>
                <span className="chip">VT {currency(p.valor_vt)}</span>
                <span className="chip">adiant. {currency(p.valor_adiantamento)}</span>
                <span className="chip">comissão {currency(p.valor_comissao)}</span>
                <span className="chip">honorários {currency(p.valor_honorarios_participacao)}</span>
              </div>
            </article>
          )) : <div className="card soft"><p className="muted">Nenhuma pessoa ativa cadastrada.</p></div>}
        </div>

        <div className="section-label">Eventos já gerados na competência</div>
        <div className="grid-2">
          {folhaGerada.map((item: any) => (
            <article className="item" key={item.id}>
              <div className="item-main">
                <div><div className="card-title">{item.descricao}</div><div className="muted">{item.tipo_folha} · venc. {String(item.vencimento).slice(8, 10)}/{String(item.vencimento).slice(5, 7)}</div></div>
                <span className="badge">{currency(item.valor)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="card accent stack">
        <div className="card-title">Gerar folha como contas a pagar</div>
        <p className="muted">A competência fica em {ctx.mes}, mas cada evento respeita sua própria data de pagamento.</p>
        <form action={gerarContasPagarFolha} className="stack">
          <input type="hidden" name="mes" value={ctx.mes} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required>
            <option value="" disabled>Selecione a carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <button className="button" type="submit">Gerar eventos de folha</button>
        </form>
        <p className="input-note">O gerador não duplica evento já existente para a mesma pessoa, tipo e competência.</p>
      </aside>
    </section>
  </>;
}
