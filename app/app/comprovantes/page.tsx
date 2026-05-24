import { PageHead } from "@/components/app-shell";
import { StatCard } from "@/components/cards";
import { marcarComprovanteLido, registrarComprovante } from "@/features/comprovantes/actions";
import { currency, getComprovantesContext } from "@/features/comprovantes/queries";

function dateBR(value?: string) { if (!value) return "-"; const [y, m, d] = value.slice(0, 10).split("-"); return `${d}/${m}/${y}`; }

export default async function ComprovantesPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const { carteira = "all", mes } = await searchParams;
  const ctx = await getComprovantesContext(mes, carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";
  const categoriasDespesa = ctx.categorias.filter((c: any) => c.tipo === "saida" || c.tipo === "ambos" || c.tipo === "despesa");

  return <>
    <PageHead eyebrow="Captura rápida" title="Comprovantes" description="Registre prints, fotos ou PDFs, antecipe contas e depois concilie com extrato ou contas a pagar." />
    <section className="grid-3"><StatCard label="Pendentes" value={String(ctx.resumo.pendentes)} detail="aguardando conferência" /><StatCard label="Lidos" value={String(ctx.resumo.lidos)} detail="mês atual" tone="success" /><StatCard label="Conciliados" value={String(ctx.resumo.conciliados)} detail="com contas/extrato" tone="warning" /></section>
    <div style={{height:14}} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="section-label">Comprovantes do mês {ctx.ym}</div>
        {ctx.comprovantes.length ? ctx.comprovantes.map((c: any) => <article className="item stack" key={c.id}>
          <div className="item-main"><div><div className="card-title">{c.favorecido || c.arquivo_nome || "Comprovante"}</div><div className="muted">{dateBR(c.data_documento)} · {c.carteiras?.nome || "Carteira"}</div></div><div className="value">{currency(c.valor)}</div></div>
          <div className="chips"><span className={c.status === "conciliado" ? "badge success" : c.status === "pendente" ? "badge warning" : "badge"}>{c.status}</span>{c.contas_pagar?.descricao ? <span className="chip">{c.contas_pagar.descricao}</span> : null}{c.arquivo_nome ? <span className="chip">{c.arquivo_nome}</span> : null}</div>
          {c.status === "pendente" ? <form action={marcarComprovanteLido}><input type="hidden" name="id" value={c.id}/><button className="button secondary" type="submit">Marcar como lido</button></form> : null}
        </article>) : <div className="card soft"><p className="muted">Nenhum comprovante registrado nessa competência.</p></div>}
      </div>
      <aside className="card accent stack">
        <form action={registrarComprovante} className="stack">
          <div className="card-title">Registrar comprovante</div>
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required><option value="" disabled>Carteira</option>{ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          <input className="input" type="file" name="arquivo" />
          <input className="input" name="arquivo_url" placeholder="URL do arquivo no Drive/Supabase, opcional" />
          <div className="form-grid"><input className="input" name="valor" placeholder="Valor" required /><input className="input" name="data_documento" type="date" required /></div>
          <input className="input" name="favorecido" placeholder="Favorecido/fornecedor" />
          <div className="form-grid"><select className="select" name="categoria_id" defaultValue=""><option value="">Categoria</option>{categoriasDespesa.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select><select className="select" name="centro_id" defaultValue=""><option value="">Centro</option>{ctx.centros.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select></div>
          <select className="select" name="conta_pagar_id" defaultValue=""><option value="">Não vincular conta agora</option>{ctx.contasPagar.map((c: any) => <option value={c.id} key={c.id}>{c.descricao} · {currency(c.valor)}</option>)}</select>
          <label className="checkline"><input type="checkbox" name="criar_conta" /> Criar conta a pagar pendente se não houver vínculo</label>
          <textarea className="input" name="observacoes" placeholder="Observações" />
          <button className="button" type="submit">Salvar comprovante</button>
          <p className="input-note">Nesta versão o app registra metadados e vínculo. O upload físico pode usar URL externa ou Supabase Storage na próxima rodada.</p>
        </form>
      </aside>
    </section>
  </>;
}
