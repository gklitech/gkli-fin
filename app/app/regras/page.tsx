import { PageHead } from "@/components/app-shell";
import { criarRegra, alternarRegra, excluirRegra } from "@/features/regras/actions";
import { getRegrasContext } from "@/features/regras/queries";

export default async function RegrasPage({ searchParams }: { searchParams: Promise<{ carteira?: string }> }) {
  const { carteira = "all" } = await searchParams;
  const ctx = await getRegrasContext(carteira);

  return <>
    <PageHead eyebrow="Automação" title="Regras de categorização" description="Termos recorrentes do extrato viram categoria, centro e sugestão de classificação com confiança operacional." />
    <div className="grid-2">
      <form action={criarRegra} className="card accent stack">
        <div className="card-title">Nova regra real</div>
        <select className="select" name="carteira_id" defaultValue={carteira !== "all" ? carteira : ""}>
          <option value="">Todas as carteiras</option>
          {ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}
        </select>
        <input className="input" name="termo" placeholder="termo do extrato, fornecedor ou descrição" required />
        <div className="form-grid">
          <select className="select" name="categoria_id" defaultValue=""><option value="">Categoria</option>{ctx.categorias.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          <select className="select" name="centro_id" defaultValue=""><option value="">Centro de custo</option>{ctx.centros.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
        </div>
        <input className="input" name="confianca" type="number" min="0" max="100" defaultValue="95" placeholder="confiança %" />
        <button className="button">Salvar regra</button>
        <p className="input-note">Essa tela grava em banco e alimenta a classificação do preview de extratos.</p>
      </form>

      <div className="stack">
        <div className="section-label">Regras cadastradas</div>
        {ctx.regras.length === 0 ? <div className="card soft stack"><div className="card-title">Nenhuma regra cadastrada</div><p className="muted">Cadastre termos reais ou rode o seed de classificação.</p></div> : ctx.regras.map((r: any) => <div className="item stack" key={`${r.origem}-${r.id}`}>
          <div className="row"><span className="card-title">{r.termo}</span><span className={r.ativo ? "badge success" : "badge"}>{r.ativo ? "ativo" : "inativo"}</span></div>
          <p className="muted">{r.categoria_nome || "Sem categoria"} • {r.centro_nome || "Sem centro"}</p>
          <div className="chips"><span className="chip">{r.origem}</span><span className="chip active">{r.confianca || 100}%</span>{r.carteiras?.nome ? <span className="chip">{r.carteiras.nome}</span> : <span className="chip">global</span>}</div>
          <div className="row">
            <form action={alternarRegra}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="origem" value={r.origem} /><input type="hidden" name="ativo" value={String(!r.ativo)} /><button className="button secondary" type="submit">{r.ativo ? "Desativar" : "Ativar"}</button></form>
            <form action={excluirRegra}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="origem" value={r.origem} /><button className="button ghost" type="submit">Excluir</button></form>
          </div>
        </div>)}
      </div>
    </div>
  </>;
}
