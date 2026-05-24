import { PageHead } from "@/components/app-shell";
import { criarCarteira, atualizarCarteira } from "@/features/cadastros/actions";
import { listCarteiras } from "@/features/cadastros/queries";

const colors = ["#0F4C81", "#0F766E", "#7C3AED", "#C2410C", "#9B1B30", "#059669", "#2563EB", "#334155"];
const tipos = ["empresarial", "pessoal", "familiar", "cliente", "condominio", "investimento"];

function ColorPill({ color }: { color: string }) {
  return (
    <span className="chip" style={{ background: color, color: "white", borderColor: color }}>
      {color}
    </span>
  );
}

export default async function CarteirasPage() {
  const carteiras = await listCarteiras();

  return (
    <>
      <PageHead
        eyebrow="Gestão administrativa"
        title="Carteiras"
        description="Cadastre os contextos financeiros independentes. Cada carteira pode ter cor própria e isola a operação."
      />

      <section className="stack">
        <form action={criarCarteira} className="card accent stack">
          <div className="row">
            <div>
              <div className="card-title">Nova carteira</div>
              <p className="muted">Primeiro passo para começar o FIN limpo.</p>
            </div>
            <span className="badge">base</span>
          </div>

          <input className="input" name="nome" placeholder="Nome da carteira" required />

          <div className="form-grid">
            <select className="input" name="tipo" defaultValue="empresarial" aria-label="Tipo da carteira">
              {tipos.map((tipo) => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>

            <select className="input" name="cor_principal" defaultValue="#0F4C81" aria-label="Cor principal">
              {colors.map((color) => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
          </div>

          <div className="chips" aria-label="Cores disponíveis">
            {colors.map((color) => <ColorPill key={color} color={color} />)}
          </div>

          <button className="button" type="submit">Cadastrar carteira</button>
        </form>

        <section className="stack">
          <div className="row">
            <div className="section-label">Carteiras cadastradas</div>
            <span className="badge">{carteiras.length}</span>
          </div>

          {carteiras.length === 0 ? (
            <div className="card soft stack">
              <div className="card-title">Nenhuma carteira cadastrada</div>
              <p className="muted">Crie uma carteira para liberar contas, categorias, centros e importações.</p>
            </div>
          ) : null}

          {carteiras.map((carteira) => (
            <form
              action={atualizarCarteira}
              className="item stack"
              style={{ borderLeftColor: carteira.cor_principal }}
              key={carteira.id}
            >
              <input type="hidden" name="id" value={carteira.id} />

              <div className="row">
                <div className="stack" style={{ gap: 3 }}>
                  <span className="card-title" style={{ marginBottom: 0 }}>{carteira.nome}</span>
                  <span className="muted">{carteira.tipo} · {carteira.cor_principal}</span>
                </div>
                <span className={carteira.ativo ? "badge success" : "badge danger"}>
                  {carteira.ativo ? "ativa" : "inativa"}
                </span>
              </div>

              <input className="input" name="nome" defaultValue={carteira.nome} required />

              <div className="form-grid">
                <select className="input" name="tipo" defaultValue={carteira.tipo} aria-label="Tipo">
                  {tipos.map((tipo) => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>

                <select className="input" name="cor_principal" defaultValue={carteira.cor_principal} aria-label="Cor principal">
                  {colors.map((color) => (
                    <option key={color} value={color}>{color}</option>
                  ))}
                </select>
              </div>

              <select className="input" name="ativo" defaultValue={String(carteira.ativo)} aria-label="Status">
                <option value="true">ativa</option>
                <option value="false">inativa</option>
              </select>

              <button className="button secondary" type="submit">Salvar carteira</button>
            </form>
          ))}
        </section>
      </section>
    </>
  );
}
