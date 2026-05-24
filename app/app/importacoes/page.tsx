import { PageHead } from "@/components/app-shell";
import { gerarPreviewImportacaoExtrato, confirmarImportacaoExtrato, cancelarImportacaoExtrato, atualizarItemImportacaoExtrato, confirmarItemImportacaoExtrato, ignorarItemImportacaoExtrato } from "@/features/importacoes/actions";
import { CategorizacaoFields } from "@/components/categorizacao-fields";
import { getImportacoesContext } from "@/features/importacoes/queries";

function money(value: number | string) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dateBR(value: string) {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function statusBadge(status: string) {
  if (status === "novo") return <span className="badge success">novo</span>;
  if (status === "duplicado") return <span className="badge warning">duplicado</span>;
  if (status === "importado") return <span className="badge success">importado</span>;
  if (status === "confirmada") return <span className="badge success">confirmada</span>;
  if (status === "cancelada") return <span className="badge danger">cancelada</span>;
  return <span className="badge">{status}</span>;
}

export default async function ImportacoesPage({ searchParams }: { searchParams: Promise<{ importacao?: string }> }) {
  const params = await searchParams;
  const ctx = await getImportacoesContext(params.importacao);
  const primeiraCarteira = ctx.carteiras[0]?.id || "";

  const totalNovo = ctx.resumoItens.pendentes;
  const totalDuplicado = ctx.resumoItens.duplicados;
  const totalImportado = ctx.resumoItens.importados;
  const totalIgnorado = ctx.resumoItens.ignorados;
  const totalSaidas = ctx.itens.filter((i) => i.tipo === "saida").reduce((acc, i) => acc + Number(i.valor || 0), 0);
  const totalEntradas = ctx.itens.filter((i) => i.tipo === "entrada").reduce((acc, i) => acc + Number(i.valor || 0), 0);

  return (
    <>
      <PageHead
        eyebrow="Importações"
        title="Importar extratos"
        description="OFX/CSV entra como prévia, aplica regras, evita duplicidade e pode conciliar contas a pagar existentes."
      />

      <div className="grid-2">
        <form action={gerarPreviewImportacaoExtrato} className="card accent stack">
          <div>
            <div className="card-title">Nova importação</div>
            <p className="muted">Formato CSV: data;descricao;valor;tipo. OFX também é aceito.</p>
          </div>

          <label className="stack">
            <span className="section-label">Carteira</span>
            <select className="select" name="carteira_id" defaultValue={primeiraCarteira} required>
              <option value="" disabled>Selecione</option>
              {ctx.carteiras.map((carteira: any) => (
                <option key={carteira.id} value={carteira.id}>{carteira.nome}</option>
              ))}
            </select>
          </label>

          <label className="stack">
            <span className="section-label">Conta financeira</span>
            <select className="select" name="conta_id" defaultValue="">
              <option value="">Sem conta definida</option>
              {ctx.contas.map((conta: any) => (
                <option key={conta.id} value={conta.id}>{conta.nome}{conta.banco ? ` · ${conta.banco}` : ""}</option>
              ))}
            </select>
          </label>

          <div className="upload-zone">
            <div className="upload-icon">↑</div>
            <input className="input" type="file" name="arquivo" accept=".ofx,.csv,text/csv" required />
            <p className="input-note">A importação não grava direto em movimentações. Primeiro você revisa a prévia.</p>
          </div>

          <button className="button" type="submit">Gerar prévia inteligente</button>
        </form>

        <div className="card soft stack">
          <div className="card-title">Inteligência V1</div>
          <div className="grid-2">
            <div className="alert warning">Deduplicação por hash da transação.</div>
            <div className="alert warning">Aplicação automática das regras cadastradas.</div>
            <div className="alert warning">Detecção simples de fornecedor em saídas.</div>
            <div className="alert warning">Conciliação sugerida com contas a pagar.</div>
          </div>
          <p className="muted">Nesta fase, o sistema sugere. A criação automática de contas a pagar e recorrências fica preparada para a próxima etapa, sem inventar lançamento sem revisão.</p>
        </div>
      </div>

      {ctx.importacao ? (
        <>
          <div style={{ height: 14 }} />
          <div className="grid-4">
            <div className="card stat"><span className="stat-label">Pendentes</span><span className="big">{totalNovo}</span></div>
            <div className="card stat"><span className="stat-label">Importados</span><span className="big">{totalImportado}</span></div>
            <div className="card stat"><span className="stat-label">Ignorados</span><span className="big">{totalIgnorado}</span></div>
            <div className="card stat"><span className="stat-label">Duplicados</span><span className="big">{totalDuplicado}</span></div>
          </div>

          <div style={{ height: 14 }} />
          <div className="card stack">
            <div className="row">
              <div>
                <div className="card-title">Prévia: {ctx.importacao.nome_arquivo}</div>
                <p className="muted">{ctx.importacao.total_linhas} linhas lidas · {totalNovo} pendentes na fila · {ctx.importacao.status}</p>
              </div>
              {statusBadge(ctx.importacao.status)}
            </div>

            {ctx.importacao.status === "preview" ? (
              <div className="quick-grid">
                <form action={confirmarImportacaoExtrato}>
                  <input type="hidden" name="importacao_id" value={ctx.importacao.id} />
                  <button className="button" type="submit">Confirmar classificados</button>
                </form>
                <form action={cancelarImportacaoExtrato}>
                  <input type="hidden" name="importacao_id" value={ctx.importacao.id} />
                  <button className="button secondary" type="submit">Cancelar</button>
                </form>
              </div>
            ) : null}

            <p className="muted">A fila abaixo mostra apenas lançamentos pendentes. Ao confirmar, ele pode só virar movimentação, conciliar uma conta a pagar existente ou criar uma conta já paga.</p>

            <div className="list">
              {!ctx.itens.length ? <p className="muted">Fila limpa. Os lançamentos confirmados foram enviados para Movimentações.</p> : null}
              {ctx.itens.map((item: any) => {
                const categoriasDisponiveis = ctx.categorias.filter((categoria: any) => {
                  const mesmaCarteira = !categoria.carteira_id || categoria.carteira_id === item.carteira_id;
                  const tipoOk = categoria.tipo === "ambos" || categoria.tipo === item.tipo || (item.tipo === "entrada" && categoria.tipo === "receita") || (item.tipo === "saida" && categoria.tipo === "despesa");
                  return mesmaCarteira && tipoOk;
                });
                const centrosDisponiveis = ctx.centros.filter((centro: any) => !centro.carteira_id || centro.carteira_id === item.carteira_id);
                const termoSugerido = item.fornecedor_detectado || item.descricao.split(" ").slice(0, 3).join(" ");

                return (
                  <article key={item.id} className="item stack">
                    <div className="item-main">
                      <div className="stack" style={{ gap: 5 }}>
                        <div className="value">{item.descricao}</div>
                        <div className="muted">{dateBR(item.data)} · {item.tipo} {item.fornecedor_detectado ? `· ${item.fornecedor_detectado}` : ""}</div>
                        <div className="chips">
                          {item.categorias?.nome ? <span className="chip active">sugerida: {item.categorias.nome}</span> : <span className="chip">sem sugestão</span>}
                          {item.centros_custo?.nome ? <span className="chip active">{item.centros_custo.nome}</span> : null}
                          {item.sugestao ? <span className="chip">{item.sugestao}</span> : null}
                          {item.candidato_conta_pagar?.descricao || item.candidato_observacao ? <span className="chip active">conciliar: {item.candidato_conta_pagar?.descricao || item.candidato_observacao}</span> : null}
                          {item.criar_conta_pagar ? <span className="chip">sugerir conta a pagar</span> : null}
                          {item.criar_recorrencia ? <span className="chip">possível recorrência</span> : null}
                        </div>
                      </div>
                      <div className="stack" style={{ justifyItems: "end", gap: 6 }}>
                        <div className="big" style={{ fontSize: 22 }}>{money(item.valor)}</div>
                        {statusBadge(item.status)}
                      </div>
                    </div>

                    {ctx.importacao.status === "preview" && item.status !== "duplicado" ? (
                      <>
                      <form action={atualizarItemImportacaoExtrato} className="stack">
                        <input type="hidden" name="item_id" value={item.id} />
                        <input type="hidden" name="importacao_id" value={ctx.importacao.id} />
                        <input type="hidden" name="carteira_id" value={item.carteira_id} />

                        <CategorizacaoFields
                          categorias={categoriasDisponiveis}
                          centros={centrosDisponiveis}
                          defaultCategoriaId={item.categoria_id || ""}
                          defaultCentroId={item.centro_id || ""}
                        />



                        <div className="card soft stack" style={{ padding: 12, boxShadow: "none" }}>
                          <div className="section-label">Ação no contas a pagar</div>
                          <label className="row" style={{ justifyContent: "flex-start" }}>
                            <input type="radio" name="acao_conciliacao" value="importar_movimentacao" defaultChecked={!item.acao_conciliacao || item.acao_conciliacao === "importar_movimentacao"} />
                            <span className="muted">Apenas importar movimentação</span>
                          </label>
                          <label className="row" style={{ justifyContent: "flex-start" }}>
                            <input type="radio" name="acao_conciliacao" value="conciliar_conta" defaultChecked={item.acao_conciliacao === "conciliar_conta"} disabled={!item.candidato_conta_pagar_id && !item.conta_pagar_id} />
                            <span className="muted">Conciliar e atualizar conta a pagar sugerida</span>
                          </label>
                          <label className="row" style={{ justifyContent: "flex-start" }}>
                            <input type="radio" name="acao_conciliacao" value="criar_conta_paga" defaultChecked={item.acao_conciliacao === "criar_conta_paga"} disabled={item.tipo !== "saida"} />
                            <span className="muted">Criar nova conta a pagar já paga</span>
                          </label>
                          <input type="hidden" name="candidato_conta_pagar_id" value={item.candidato_conta_pagar_id || ""} />
                          <input type="hidden" name="conta_pagar_id" value={item.conta_pagar_id || item.candidato_conta_pagar_id || ""} />
                          {item.candidato_observacao ? <p className="input-note">Sugestão: {item.candidato_observacao} · confiança {item.candidato_confianca || 0}%.</p> : null}
                        </div>

                        <div className="card soft stack" style={{ padding: 12, boxShadow: "none" }}>
                          <label className="row" style={{ justifyContent: "flex-start" }}>
                            <input type="checkbox" name="criar_regra" />
                            <span className="muted">Aplicar sempre quando aparecer este termo</span>
                          </label>
                          <input className="input" name="termo_regra" defaultValue={termoSugerido} placeholder="Termo da regra. Ex.: IFOOD, UBER, GOOGLE" />
                        </div>

                        <div className="quick-grid">
                          <button className="button secondary" type="submit">Salvar rascunho</button>
                          <button className="button" formAction={confirmarItemImportacaoExtrato}>Confirmar e tirar da fila</button>
                        </div>
                      </form>

                      <form action={ignorarItemImportacaoExtrato}>
                        <input type="hidden" name="item_id" value={item.id} />
                        <input type="hidden" name="importacao_id" value={ctx.importacao.id} />
                        <button className="button secondary" type="submit">Ignorar lançamento</button>
                      </form>
                      </>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </>
      ) : null}

      <div style={{ height: 14 }} />
      <div className="card stack">
        <div className="card-title">Últimas importações</div>
        <div className="list">
          {ctx.importacoes.length ? ctx.importacoes.map((imp: any) => (
            <a className="item" href={`/app/importacoes?importacao=${imp.id}`} key={imp.id}>
              <div className="item-main">
                <div>
                  <div className="value">{imp.nome_arquivo}</div>
                  <div className="muted">{imp.total_linhas} linhas · {imp.total_importadas} importadas · {imp.total_duplicadas} duplicadas</div>
                </div>
                {statusBadge(imp.status)}
              </div>
            </a>
          )) : <p className="muted">Nenhuma importação ainda.</p>}
        </div>
      </div>
    </>
  );
}
