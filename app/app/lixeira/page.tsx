import { PageHead } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { excluirMovimentacaoDefinitivamente, restaurarMovimentacaoDaLixeira } from "@/features/movimentacoes/actions";

function money(value: number | string) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dateBR(value: string) {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function dateTimeBR(value: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export default async function LixeiraPage({ searchParams }: { searchParams: Promise<{ carteira?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("movimentacoes")
    .select("*, carteiras(nome), contas_financeiras(nome,banco), categorias(nome,tipo), centros_custo(nome)")
    .not("excluido_em", "is", null)
    .order("excluido_em", { ascending: false });

  if (params.carteira && params.carteira !== "all") query = query.eq("carteira_id", params.carteira);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const movimentos = data || [];
  const total = movimentos.reduce((acc: number, mov: any) => acc + Math.abs(Number(mov.valor || 0)), 0);
  const entradas = movimentos.filter((m: any) => m.tipo === "entrada").length;
  const saidas = movimentos.filter((m: any) => m.tipo === "saida").length;

  return (
    <>
      <PageHead
        eyebrow="Gestão"
        title="Lixeira financeira"
        description="Movimentos excluídos ficam retidos aqui para auditoria, restauração ou exclusão definitiva."
      />

      <div className="grid-3">
        <div className="card stat"><span className="stat-label">Na lixeira</span><span className="big">{movimentos.length}</span></div>
        <div className="card stat"><span className="stat-label">Valor auditado</span><span className="big">{money(total)}</span></div>
        <div className="card stat"><span className="stat-label">Entradas / saídas</span><span className="big">{entradas} / {saidas}</span></div>
      </div>

      <div style={{ height: 14 }} />

      <section className="card stack">
        <div className="row page-head-row">
          <div>
            <div className="card-title">Movimentos excluídos</div>
            <p className="muted">Restaure quando a exclusão foi indevida ou remova definitivamente depois da conferência.</p>
          </div>
        </div>

        <div className="list">
          {movimentos.length ? movimentos.map((mov: any) => (
            <article key={mov.id} className="item stack">
              <div className="item-main">
                <div>
                  <div className="value">{mov.descricao || "Movimento sem descrição"}</div>
                  <div className="muted">
                    {dateBR(mov.data)} · {mov.carteiras?.nome || "sem carteira"} {mov.contas_financeiras?.nome ? `· ${mov.contas_financeiras.nome}` : ""}
                  </div>
                  <div className="chips" style={{ marginTop: 8 }}>
                    <span className={mov.tipo === "entrada" ? "chip active" : "chip"}>{mov.tipo}</span>
                    {mov.categorias?.nome ? <span className="chip active">{mov.categorias.nome}</span> : <span className="chip">sem categoria</span>}
                    {mov.centros_custo?.nome ? <span className="chip active">{mov.centros_custo.nome}</span> : <span className="chip">sem centro</span>}
                    <span className="chip">excluído em {dateTimeBR(mov.excluido_em)}</span>
                  </div>
                  {mov.exclusao_motivo ? <p className="muted" style={{ marginTop: 8 }}>Motivo: {mov.exclusao_motivo}</p> : null}
                </div>
                <div className={mov.tipo === "entrada" ? "badge success" : "badge danger"}>{money(mov.valor)}</div>
              </div>

              <div className="row" style={{ justifyContent: "flex-end", gap: 10 }}>
                <form action={restaurarMovimentacaoDaLixeira}>
                  <input type="hidden" name="id" value={mov.id} />
                  <button className="button secondary" type="submit">Restaurar</button>
                </form>

                <form action={excluirMovimentacaoDefinitivamente}>
                  <input type="hidden" name="id" value={mov.id} />
                  <button className="button secondary" type="submit" style={{ borderColor: "#fecaca", color: "#b91c1c", background: "#fff7f7" }}>
                    Excluir definitivo
                  </button>
                </form>
              </div>
            </article>
          )) : <p className="muted">Nenhum movimento na lixeira.</p>}
        </div>
      </section>
    </>
  );
}
