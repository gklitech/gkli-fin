import { PageHead } from "@/components/app-shell";
import { atualizarMovimentacao, enviarMovimentacaoParaLixeira, enviarMovimentacoesEmMassaParaLixeira } from "@/features/movimentacoes/actions";
import { getMovimentacoesContext } from "@/features/movimentacoes/queries";
import { CategorizacaoFields } from "@/components/categorizacao-fields";
import { MovimentacoesBulkDelete } from "@/components/movimentacoes-bulk-delete";

function money(value: number | string) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dateBR(value: string) {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function monthOptions(selectedMonth: string) {
  const options: string[] = [];
  const today = new Date();
  for (let offset = -18; offset <= 6; offset++) {
    const date = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    options.push(date.toISOString().slice(0, 7));
  }
  if (selectedMonth && !options.includes(selectedMonth)) options.unshift(selectedMonth);
  return options;
}

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(date);
}

function valorNumerico(mov: any) {
  return Number(mov?.valor || 0);
}

function isEntrada(mov: any) {
  const valor = valorNumerico(mov);
  return mov?.tipo === "entrada" || (valor > 0 && mov?.tipo !== "saida");
}

function isSaida(mov: any) {
  const valor = valorNumerico(mov);
  return mov?.tipo === "saida" || valor < 0;
}

function valorAbsoluto(mov: any) {
  return Math.abs(valorNumerico(mov));
}

export default async function MovPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string }> }) {
  const params = await searchParams;
  const ctx = await getMovimentacoesContext({ carteira: params.carteira, mes: params.mes });

  const entradasLista = ctx.movimentacoes.filter(isEntrada);
  const saidasLista = ctx.movimentacoes.filter(isSaida);
  const entradas = entradasLista.reduce((acc: number, mov: any) => acc + valorAbsoluto(mov), 0);
  const saidas = saidasLista.reduce((acc: number, mov: any) => acc + valorAbsoluto(mov), 0);
  const saldoPeriodo = entradas - saidas;
  const semCategoria = ctx.movimentacoes.filter((m: any) => !m.categoria_id).length;
  const bulkFormId = "bulk-delete-movimentacoes";
  const mesesDisponiveis = monthOptions(ctx.mes);

  return (
    <>
      <PageHead
        eyebrow="Controle"
        title="Movimentações"
        description="Lançamentos importados do extrato, com categoria, centro e conciliação editáveis depois da importação."
      />

      <div className="grid-3">
        <div className="card stat">
          <span className="stat-label">Entradas</span>
          <span className="big">{money(entradas)}</span>
          <span className="muted">{entradasLista.length} lançamento{entradasLista.length === 1 ? "" : "s"}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Saídas</span>
          <span className="big">{money(saidas)}</span>
          <span className="muted">{saidasLista.length} lançamento{saidasLista.length === 1 ? "" : "s"}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Saldo do período</span>
          <span className="big">{money(saldoPeriodo)}</span>
          <span className="muted">Entradas - saídas</span>
        </div>
      </div>

      <div style={{ height: 14 }} />
      <div className="grid-3">
        <div className="card stat">
          <span className="stat-label">Sem categoria</span>
          <span className="big">{semCategoria}</span>
          <span className="muted">{ctx.movimentacoes.length ? Math.round((semCategoria / ctx.movimentacoes.length) * 100) : 0}% do filtro</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Total no filtro</span>
          <span className="big">{ctx.movimentacoes.length}</span>
          <span className="muted">Movimentações ativas</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Competência</span>
          <span className="big">{monthLabel(ctx.mes)}</span>
          <span className="muted">Filtro mensal fechado</span>
        </div>
      </div>

      <div style={{ height: 14 }} />
      <div className="card stack">
        <div className="row page-head-row">
          <div>
            <div className="card-title">Lançamentos do mês</div>
            <p className="muted">Ajuste categoria e centro mesmo depois de confirmar a importação.</p>
          </div>
          <form className="quick-grid" style={{ minWidth: 260 }}>
            <select className="select" name="carteira" defaultValue={ctx.carteira}>
              <option value="all">Todas</option>
              {ctx.carteiras.map((carteira: any) => <option key={carteira.id} value={carteira.id}>{carteira.nome}</option>)}
            </select>
            <select className="select" name="mes" defaultValue={ctx.mes} aria-label="Mês de referência">
              {mesesDisponiveis.map((mes) => (
                <option key={mes} value={mes}>{monthLabel(mes)}</option>
              ))}
            </select>
            <button className="button secondary" type="submit" style={{ gridColumn: "1 / -1" }}>Filtrar</button>
          </form>
        </div>

        <form id={bulkFormId} action={enviarMovimentacoesEmMassaParaLixeira} />

        <MovimentacoesBulkDelete formId={bulkFormId} total={ctx.movimentacoes.length} />

        <div className="list">
          {ctx.movimentacoes.length ? ctx.movimentacoes.map((mov: any) => {
            const categoriasDisponiveis = ctx.categorias.filter((categoria: any) => {
              const mesmaCarteira = !categoria.carteira_id || categoria.carteira_id === mov.carteira_id;
              const tipoOk = categoria.tipo === "ambos" || categoria.tipo === mov.tipo || (isEntrada(mov) && categoria.tipo === "receita") || (isSaida(mov) && categoria.tipo === "despesa");
              return mesmaCarteira && tipoOk;
            });
            const centrosDisponiveis = ctx.centros.filter((centro: any) => !centro.carteira_id || centro.carteira_id === mov.carteira_id);
            const termoSugerido = String(mov.descricao || "").split(" ").slice(0, 3).join(" ");
            const entrada = isEntrada(mov);
            const saida = isSaida(mov);
            const tipoExibicao = entrada ? "entrada" : saida ? "saida" : mov.tipo || "indefinido";

            return (
              <article key={mov.id} className="item stack">
                <div className="item-main">
                  <label className="row" style={{ justifyContent: "flex-start", gap: 8, alignSelf: "start" }}>
                    <input
                      type="checkbox"
                      name="ids"
                      value={mov.id}
                      form={bulkFormId}
                      data-bulk-movimentacao={bulkFormId}
                      aria-label={`Selecionar movimentação ${mov.descricao || mov.id}`}
                    />
                  </label>
                  <div>
                    <div className="value">{mov.descricao}</div>
                    <div className="muted">{dateBR(mov.data)} · {mov.carteiras?.nome || "sem carteira"} {mov.contas_financeiras?.nome ? `· ${mov.contas_financeiras.nome}` : ""}</div>
                    <div className="chips" style={{ marginTop: 8 }}>
                      <span className={entrada ? "chip active" : "chip"}>{tipoExibicao}</span>
                      {mov.categorias?.nome ? <span className="chip active">{mov.categorias.nome}</span> : <span className="chip">sem categoria</span>}
                      {mov.centros_custo?.nome ? <span className="chip active">{mov.centros_custo.nome}</span> : <span className="chip">sem centro</span>}
                    </div>
                  </div>
                  <div className={entrada ? "badge success" : "badge danger"}>{money(valorAbsoluto(mov))}</div>
                </div>

                <form action={atualizarMovimentacao} className="stack">
                  <input type="hidden" name="id" value={mov.id} />
                  <input type="hidden" name="carteira_id" value={mov.carteira_id} />

                  <CategorizacaoFields
                    categorias={categoriasDisponiveis}
                    centros={centrosDisponiveis}
                    defaultCategoriaId={mov.categoria_id || ""}
                    defaultCentroId={mov.centro_id || ""}
                  />

                  <label className="stack">
                    <span className="section-label">Conciliação</span>
                    <select className="select" name="status_conciliacao" defaultValue={mov.status_conciliacao || "nao_conciliado"}>
                      <option value="nao_conciliado">Não conciliado</option>
                      <option value="sugerido">Sugerido</option>
                      <option value="conciliado">Conciliado</option>
                      <option value="conciliado_divergente">Conciliado com divergência</option>
                      <option value="divergente">Divergente</option>
                      <option value="desconsiderado">Desconsiderado</option>
                    </select>
                  </label>

                  <div className="card soft stack" style={{ padding: 12, boxShadow: "none" }}>
                    <label className="row" style={{ justifyContent: "flex-start" }}>
                      <input type="checkbox" name="criar_regra" />
                      <span className="muted">Salvar esta classificação como regra</span>
                    </label>
                    <input className="input" name="termo_regra" defaultValue={termoSugerido} placeholder="Termo da regra. Ex.: IFOOD, UBER, GOOGLE" />
                  </div>

                  <div className="row" style={{ justifyContent: "space-between", alignItems: "end", gap: 12 }}>
                    <button className="button secondary" type="submit">Salvar alterações</button>
                  </div>
                </form>

                <form action={enviarMovimentacaoParaLixeira} className="card soft stack" style={{ padding: 12, boxShadow: "none", borderColor: "#fecaca", background: "#fff7f7" }}>
                  <input type="hidden" name="id" value={mov.id} />
                  <label className="stack">
                    <span className="section-label">Lixeira</span>
                    <input className="input" name="motivo" placeholder="Motivo da exclusão (opcional)" />
                  </label>
                  <button className="button secondary" type="submit" style={{ borderColor: "#fecaca", color: "#b91c1c", background: "#fff" }}>
                    Enviar para lixeira
                  </button>
                </form>
              </article>
            );
          }) : <p className="muted">Nenhuma movimentação encontrada neste filtro.</p>}
        </div>
      </div>
    </>
  );
}
