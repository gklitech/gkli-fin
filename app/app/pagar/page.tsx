import { PageHead } from "@/components/app-shell";
import { criarContaPagar, gerarContasPagarDoOrcamento } from "@/features/contas-pagar/actions";
import { currency, getContasPagarContext } from "@/features/contas-pagar/queries";
import { gerarContasPagarFolha } from "@/features/folha/actions";

function dateBR(value?: string) {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function badge(status: string) {
  const cls = status === "atrasado" ? "badge danger" : ["pago", "conciliado"].includes(status) ? "badge success" : status === "parcial" ? "badge warning" : "badge";
  return <span className={cls}>{status}</span>;
}

export default async function PagarPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string; aviso?: string; sucesso?: string; erro?: string }> }) {
  const { carteira = "all", mes, aviso, sucesso, erro } = await searchParams;
  const ctx = await getContasPagarContext(mes, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";
  const categoriasDespesa = ctx.categorias.filter((c: any) => c.tipo === "saida" || c.tipo === "ambos" || c.tipo === "despesa");

  return <>
    <PageHead eyebrow="Operacional" title="Contas a pagar" description="Base prevista por orçamento/folha e baixa real por conciliação de extrato." />


    {erro === "selecione_carteira" ? (
      <div className="alert danger">Selecione uma carteira antes de gerar contas previstas.</div>
    ) : null}

    {aviso === "orcamento_vazio" ? (
      <div className="alert warning">Não encontrei previsão orçamentária de despesa para essa carteira/mês. Cadastre o orçamento da competência ou gere uma conta manual.</div>
    ) : null}

    {aviso === "orcamento_sem_valor" ? (
      <div className="alert warning">A previsão orçamentária encontrada não possui valores de despesa maiores que zero para gerar contas.</div>
    ) : null}

    {sucesso === "orcamento_gerado" ? (
      <div className="alert success">Contas previstas geradas a partir do orçamento.</div>
    ) : null}

    {sucesso === "orcamento_ja_existia" ? (
      <div className="alert warning">As contas previstas desse orçamento já existiam para a competência selecionada. Nada foi duplicado.</div>
    ) : null}

    <div className="chips">
      <span className="chip active">Competência {ctx.mes}</span>
      <span className="chip">Aberto</span>
      <span className="chip">Pago/conciliado</span>
      <span className="chip">Folha</span>
    </div>

    <div style={{ height: 14 }} />
    <section className="grid-4">
      <div className="card stat"><span className="stat-label">Aberto</span><span className="big">{currency(ctx.resumo.aberto)}</span></div>
      <div className="card stat"><span className="stat-label">Pago/conciliado</span><span className="big">{currency(ctx.resumo.pago)}</span></div>
      <div className="card stat"><span className="stat-label">Folha prevista</span><span className="big">{currency(ctx.resumo.folha)}</span></div>
      <div className="card stat"><span className="stat-label">Itens</span><span className="big">{ctx.resumo.total}</span></div>
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="section-label">Lançamentos da competência</div>
        <div className="grid-2 grid-2-xl">
          {ctx.contasPagar.length ? ctx.contasPagar.map((item: any) => (
            <article className="item stack" key={item.id}>
              <div className="item-main">
                <div>
                  <div className="card-title">{item.descricao}</div>
                  <div className="muted">{item.fornecedor || "Sem fornecedor"} · venc. {dateBR(item.vencimento)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="value">{currency(item.valor)}</div>
                  {item.valor_pago ? <div className="muted">pago {currency(item.valor_pago)}</div> : null}
                </div>
              </div>
          
    {erro === "selecione_carteira" ? (
      <div className="alert danger">Selecione uma carteira antes de gerar contas previstas.</div>
    ) : null}

    {aviso === "orcamento_vazio" ? (
      <div className="alert warning">Não encontrei previsão orçamentária de despesa para essa carteira/mês. Cadastre o orçamento da competência ou gere uma conta manual.</div>
    ) : null}

    {aviso === "orcamento_sem_valor" ? (
      <div className="alert warning">A previsão orçamentária encontrada não possui valores de despesa maiores que zero para gerar contas.</div>
    ) : null}

    {sucesso === "orcamento_gerado" ? (
      <div className="alert success">Contas previstas geradas a partir do orçamento.</div>
    ) : null}

    {sucesso === "orcamento_ja_existia" ? (
      <div className="alert warning">As contas previstas desse orçamento já existiam para a competência selecionada. Nada foi duplicado.</div>
    ) : null}

    <div className="chips">
                {badge(item.status)}
                <span className="chip">{item.categorias?.nome || "sem categoria"}</span>
                <span className="chip">{item.centros_custo?.nome || "sem centro"}</span>
                {item.tipo_folha ? <span className="chip active">{item.tipo_folha}</span> : null}
                {item.tipo_origem ? <span className="chip">origem: {item.tipo_origem}</span> : null}
              </div>
            </article>
          )) : <div className="card soft"><p className="muted">Nenhuma conta a pagar nessa competência. Gere a base pelo orçamento, pela folha ou cadastre manualmente.</p></div>}
        </div>
      </div>

      <aside className="stack">
        <form action={gerarContasPagarDoOrcamento} className="card accent stack">
          <div className="card-title">Gerar base do orçamento</div>
          <p className="muted">Cria contas previstas a partir da previsão orçamentária da competência.</p>
          <input type="hidden" name="mes" value={ctx.mes} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required>
            <option value="" disabled>Selecione a carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <button className="button" type="submit">Gerar contas previstas</button>
        </form>

        <form action={gerarContasPagarFolha} className="card accent stack">
          <div className="card-title">Gerar folha do mês</div>
          <p className="muted">Cria VT, adiantamento, comissão, salário e participação em honorários por data de pagamento.</p>
          <input type="hidden" name="mes" value={ctx.mes} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required>
            <option value="" disabled>Selecione a carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <button className="button" type="submit">Gerar eventos de folha</button>
        </form>

        <form action={criarContaPagar} className="card accent stack">
          <div className="card-title">Nova conta manual</div>
          <input type="hidden" name="competencia" value={`${ctx.mes}-01`} />
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required>
            <option value="" disabled>Carteira</option>
            {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
          </select>
          <input className="input" name="descricao" placeholder="Descrição" required />
          <input className="input" name="fornecedor" placeholder="Fornecedor" />
          <div className="form-grid"><input className="input" name="valor" placeholder="Valor" required /><input className="input" name="vencimento" type="date" required /></div>
          <div className="form-grid">
            <select className="select" name="categoria_id" defaultValue=""><option value="">Categoria</option>{categoriasDespesa.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
            <select className="select" name="centro_id" defaultValue=""><option value="">Centro</option>{ctx.centros.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          </div>
          <button className="button" type="submit">Salvar conta</button>
        </form>
      </aside>
    </section>
  </>;
}
