import { PageHead } from "@/components/app-shell";
import { criarCentroCusto, atualizarCentroCusto } from "@/features/cadastros/actions";
import { listCarteiras, listCentrosCusto } from "@/features/cadastros/queries";

export default async function CentrosCustoPage() {
  const [carteiras, centros] = await Promise.all([listCarteiras(), listCentrosCusto()]);
  const carteirasAtivas = carteiras.filter((c) => c.ativo);

  return (
    <>
      <PageHead eyebrow="Gestão administrativa" title="Centros de custo" description="Separe despesas, receitas e orçamento por área, projeto, unidade ou finalidade." />

      <section className="grid-2">
        <form action={criarCentroCusto} className="card accent stack">
          <div className="card-title">Novo centro de custo</div>
          <input className="input" name="nome" placeholder="Nome do centro" required />
          <select className="input" name="carteira_id" defaultValue="">
            <option value="">Global / todas as carteiras</option>
            {carteirasAtivas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          <button className="button" type="submit">Cadastrar centro</button>
        </form>

        <div className="stack">
          {centros.length === 0 ? <div className="card soft muted">Nenhum centro de custo cadastrado ainda.</div> : null}
          {centros.map((centro: any) => (
            <form action={atualizarCentroCusto} className="item" style={{ borderLeftColor: centro.carteiras?.cor_principal || "#0F4C81" }} key={centro.id}>
              <input type="hidden" name="id" value={centro.id} />
              <div className="row">
                <span className="card-title">{centro.nome}</span>
                <span className="badge">{centro.carteiras?.nome || "Global"}</span>
              </div>
              <input className="input" name="nome" defaultValue={centro.nome} required />
              <select className="input" name="carteira_id" defaultValue={centro.carteira_id || ""}>
                <option value="">Global / todas as carteiras</option>
                {carteiras.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <button className="button secondary" type="submit">Salvar centro</button>
            </form>
          ))}
        </div>
      </section>
    </>
  );
}
