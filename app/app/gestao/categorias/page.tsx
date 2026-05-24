import { PageHead } from "@/components/app-shell";
import { criarCategoria, atualizarCategoria } from "@/features/cadastros/actions";
import { listCarteiras, listCategorias, listCentrosCusto } from "@/features/cadastros/queries";

const tipos = ["ambos", "entrada", "saida"];

export default async function CategoriasPage() {
  const [carteiras, categorias, centros] = await Promise.all([listCarteiras(), listCategorias(), listCentrosCusto()]);
  const carteirasAtivas = carteiras.filter((c) => c.ativo);

  return (
    <>
      <PageHead eyebrow="Gestão administrativa" title="Categorias" description="Crie categorias globais ou específicas por carteira e vincule um centro padrão para agilizar a importação." />

      <section className="grid-2">
        <form action={criarCategoria} className="card accent stack">
          <div className="card-title">Nova categoria</div>
          <input className="input" name="nome" placeholder="Nome da categoria" required />
          <select className="input" name="tipo" defaultValue="ambos">{tipos.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select>
          <select className="input" name="carteira_id" defaultValue="">
            <option value="">Global / todas as carteiras</option>
            {carteirasAtivas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          <select className="input" name="centro_id" defaultValue="">
            <option value="">Sem centro padrão</option>
            {centros.map((centro: any) => <option key={centro.id} value={centro.id}>{centro.nome}</option>)}
          </select>
          <button className="button" type="submit">Cadastrar categoria</button>
        </form>

        <div className="stack">
          {categorias.length === 0 ? <div className="card soft muted">Nenhuma categoria cadastrada ainda.</div> : null}
          {categorias.map((categoria: any) => (
            <form action={atualizarCategoria} className="item" style={{ borderLeftColor: categoria.carteiras?.cor_principal || "#0F4C81" }} key={categoria.id}>
              <input type="hidden" name="id" value={categoria.id} />
              <div className="row">
                <span className="card-title">{categoria.nome}</span>
                <span className="badge">{categoria.tipo}</span>
              </div>
              <span className="muted">{categoria.carteiras?.nome || "Global / todas"}{categoria.centros_custo?.nome ? ` · centro padrão: ${categoria.centros_custo.nome}` : ""}</span>
              <input className="input" name="nome" defaultValue={categoria.nome} required />
              <div className="form-grid">
                <select className="input" name="tipo" defaultValue={categoria.tipo}>{tipos.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select>
                <select className="input" name="carteira_id" defaultValue={categoria.carteira_id || ""}>
                  <option value="">Global / todas as carteiras</option>
                  {carteiras.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
                <select className="input" name="centro_id" defaultValue={categoria.centro_id || ""}>
                  <option value="">Sem centro padrão</option>
                  {centros.map((centro: any) => <option key={centro.id} value={centro.id}>{centro.nome}</option>)}
                </select>
              </div>
              <button className="button secondary" type="submit">Salvar categoria</button>
            </form>
          ))}
        </div>
      </section>
    </>
  );
}
