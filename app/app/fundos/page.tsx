import { PageHead } from "@/components/app-shell";
import { ProgressCard, StatCard } from "@/components/cards";
import { salvarFundo } from "@/features/fundos/actions";
import { currency, getFundosContext } from "@/features/fundos/queries";

export default async function FundosPage({ searchParams }: { searchParams: Promise<{ carteira?: string }> }) {
  const { carteira = "all" } = await searchParams;
  const ctx = await getFundosContext(carteira);
  const primeiraCarteira = carteira !== "all" ? carteira : ctx.carteiras[0]?.id || "";
  return <>
    <PageHead eyebrow="Metas" title="Fundos financeiros" description="Controle real de objetivos financeiros, aportes mensais e saldos por carteira." />
    <section className="grid-4"><StatCard label="Saldo em fundos" value={currency(ctx.resumo.saldo)} /><StatCard label="Meta total" value={currency(ctx.resumo.meta)} /><StatCard label="Aporte mensal" value={currency(ctx.resumo.aporte)} /><StatCard label="Fundos" value={String(ctx.resumo.total)} /></section>
    <div style={{height:14}} />
    <section className="layout-dashboard">
      <div className="grid-2">
        {ctx.fundos.length ? ctx.fundos.map((f: any) => <ProgressCard key={f.id} title={f.nome} current={Number(f.saldo_atual || 0)} target={Number(f.meta || 0)} detail={`${f.carteiras?.nome || "Carteira"} · aporte mensal sugerido: ${currency(f.aporte_mensal)}`} />) : <div className="card soft stack"><div className="card-title">Nenhum fundo cadastrado</div><p className="muted">Crie fundos para reserva, impostos, folha, investimentos ou metas específicas.</p></div>}
      </div>
      <aside className="card accent stack">
        <form action={salvarFundo} className="stack">
          <div className="card-title">Novo fundo</div>
          <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required><option value="" disabled>Carteira</option>{ctx.carteiras.map((c: any) => <option value={c.id} key={c.id}>{c.nome}</option>)}</select>
          <input className="input" name="nome" placeholder="Nome do fundo" required />
          <input className="input" name="saldo_atual" placeholder="Saldo atual" />
          <input className="input" name="meta" placeholder="Meta" />
          <input className="input" name="aporte_mensal" placeholder="Aporte mensal" />
          <button className="button" type="submit">Salvar fundo</button>
        </form>
      </aside>
    </section>
  </>;
}
