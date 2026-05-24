import { PageHead } from "@/components/app-shell";
import { criarContaFinanceira, atualizarContaFinanceira } from "@/features/cadastros/actions";
import { listCarteiras, listContasFinanceiras } from "@/features/cadastros/queries";
import { currency } from "@/features/dashboard/queries";

const tipos = ["conta_corrente", "conta_poupanca", "cartao", "caixa", "investimento"];

export default async function ContasFinanceirasPage() {
  const [carteiras, contas] = await Promise.all([listCarteiras(), listContasFinanceiras()]);
  const carteirasAtivas = carteiras.filter((c) => c.ativo);

  return (
    <>
      <PageHead eyebrow="Gestão administrativa" title="Contas financeiras" description="Cadastre bancos, caixas e contas usadas em lançamentos, importações e conciliação." />

      <section className="grid-2">
        <form action={criarContaFinanceira} className="card accent stack">
          <div className="card-title">Nova conta</div>
          <select className="input" name="carteira_id" required defaultValue="">
            <option value="" disabled>Selecione a carteira</option>
            {carteirasAtivas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          <input className="input" name="nome" placeholder="Nome da conta" required />
          <input className="input" name="banco" placeholder="Banco, instituição ou origem" />
          <select className="input" name="tipo" defaultValue="conta_corrente">{tipos.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select>
          <input className="input" name="saldo_inicial" placeholder="Saldo inicial" inputMode="decimal" defaultValue="0" />
          <button className="button" type="submit">Cadastrar conta</button>
        </form>

        <div className="stack">
          {contas.length === 0 ? <div className="card soft muted">Nenhuma conta financeira cadastrada ainda.</div> : null}
          {contas.map((conta: any) => (
            <form action={atualizarContaFinanceira} className="item" style={{ borderLeftColor: conta.carteiras?.cor_principal || "#0F4C81" }} key={conta.id}>
              <input type="hidden" name="id" value={conta.id} />
              <div className="row">
                <span className="card-title">{conta.nome}</span>
                <span className={conta.ativo ? "badge success" : "badge danger"}>{conta.ativo ? "ativa" : "inativa"}</span>
              </div>
              <span className="muted">{conta.carteiras?.nome || "Carteira não encontrada"} · {conta.banco || "sem banco"} · {currency(Number(conta.saldo_inicial || 0))}</span>
              <select className="input" name="carteira_id" required defaultValue={conta.carteira_id}>{carteiras.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
              <div className="form-grid">
                <input className="input" name="nome" defaultValue={conta.nome} required />
                <input className="input" name="banco" defaultValue={conta.banco || ""} placeholder="Banco" />
                <select className="input" name="tipo" defaultValue={conta.tipo}>{tipos.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select>
                <input className="input" name="saldo_inicial" defaultValue={String(conta.saldo_inicial || 0)} inputMode="decimal" />
                <select className="input" name="ativo" defaultValue={String(conta.ativo)}><option value="true">ativa</option><option value="false">inativa</option></select>
              </div>
              <button className="button secondary" type="submit">Salvar conta</button>
            </form>
          ))}
        </div>
      </section>
    </>
  );
}
