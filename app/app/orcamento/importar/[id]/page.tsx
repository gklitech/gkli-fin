import Link from "next/link";
import { PageHead } from "@/components/app-shell";
import { StatCard } from "@/components/cards";
import { cancelarImportacaoOrcamento, confirmarImportacaoOrcamento } from "@/features/orcamento-importacao/actions";
import { getImportacaoOrcamentoDetalhe } from "@/features/orcamento-importacao/queries";
import { currency } from "@/features/dashboard/queries";

export default async function ImportacaoOrcamentoDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await getImportacaoOrcamentoDetalhe(id);
  const imp: any = ctx.importacao;
  const bloqueada = imp.status !== "preview";

  return <>
    <PageHead eyebrow="Planejamento" title="Preview da importação orçamentária" description={`${imp.nome_arquivo} · ${imp.carteiras?.nome || "Carteira"}`}>
      <span className="badge">{imp.status}</span>
    </PageHead>

    <section className="grid-4">
      <StatCard label="Linhas" value={String(ctx.resumo.linhas)} />
      <StatCard label="Válidas" value={String(ctx.resumo.validos)} tone="success" />
      <StatCard label="Com erro" value={String(ctx.resumo.erros)} tone={ctx.resumo.erros ? "danger" : "success"} />
      <StatCard label="Total válido" value={currency(ctx.resumo.total)} />
    </section>

    <div style={{ height: 14 }} />
    <section className="layout-dashboard">
      <div className="stack">
        <div className="card stack">
          <div className="row">
            <div>
              <div className="card-title">Itens encontrados</div>
              <p className="muted">Revise categorias, centros e erros antes de confirmar.</p>
            </div>
            <span className="badge">Modo: {imp.modo}</span>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Linha</th>
                  <th>Tipo</th>
                  <th>Categoria</th>
                  <th>Centro</th>
                  <th>Descrição</th>
                  <th>Valor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ctx.itens.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.linha}</td>
                    <td>{item.tipo}</td>
                    <td>{item.categoria_nome || "—"}</td>
                    <td>{item.centro_nome || "—"}</td>
                    <td>{item.descricao || "—"}</td>
                    <td>{currency(Number(item.valor_previsto || 0))}</td>
                    <td><span className={item.status === "erro" ? "badge danger" : "badge"}>{item.erro || item.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <aside className="stack">
        <div className="card stack">
          <div className="card-title">Confirmar importação</div>
          <p className="muted">Ao confirmar, os itens válidos serão gravados no orçamento da competência.</p>
          <form action={confirmarImportacaoOrcamento}>
            <input type="hidden" name="id" value={imp.id} />
            <button className="button" type="submit" disabled={bloqueada || ctx.resumo.erros > 0 || ctx.resumo.validos === 0}>Confirmar orçamento</button>
          </form>
          <form action={cancelarImportacaoOrcamento}>
            <input type="hidden" name="id" value={imp.id} />
            <button className="button ghost" type="submit" disabled={bloqueada}>Cancelar preview</button>
          </form>
          <Link className="button secondary" href="/app/orcamento/importar">Nova importação</Link>
        </div>
      </aside>
    </section>
  </>;
}
