import { PageHead } from "@/components/app-shell";
import {
  conciliarMovimentacaoContaPagar,
  desconsiderarMovimentacaoConciliacao,
  desfazerConciliacao,
  marcarMovimentacaoDivergente,
} from "@/features/conciliacao/actions";
import { getConciliacaoContext } from "@/features/conciliacao/queries";
import { currency } from "@/features/contas-pagar/queries";

function dateBR(value?: string) {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-");
  if (!y || !m || !d) return value;
  return `${d}/${m}/${y}`;
}

function diffClass(value: number) {
  if (Math.abs(value) <= 0.05) return "badge success";
  return "badge warning";
}

function scoreClass(score: number, forte?: boolean) {
  if (forte || score >= 75) return "badge success";
  if (score >= 50) return "badge warning";
  return "badge";
}

function diffLabel(value: number, arredondamento?: boolean) {
  if (arredondamento) return `Arred. ${currency(value)}`;
  return `Dif. ${currency(value)}`;
}

function monthOptions(current: string) {
  const [year, month] = current.split("-").map(Number);
  const base = new Date(Date.UTC(year, month - 1, 1));
  return Array.from({ length: 13 }, (_, index) => {
    const date = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + index - 6, 1));
    const value = date.toISOString().slice(0, 7);
    const label = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
    return { value, label };
  });
}

function buildReturnTo(mes: string, carteira: string) {
  const params = new URLSearchParams();
  params.set("mes", mes);
  if (carteira && carteira !== "all") params.set("carteira", carteira);
  return `/app/conciliacao?${params.toString()}`;
}

function safeMessage(value?: string) {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function contaLabel(conta: any) {
  return conta.descricao || conta.fornecedor || conta.pessoas?.nome || "Conta";
}

export default async function ConcPage({ searchParams }: { searchParams: Promise<{ carteira?: string; mes?: string; status?: string; msg?: string }> }) {
  const { carteira = "all", mes, status, msg } = await searchParams;
  const ctx = await getConciliacaoContext(mes, carteira);
  const months = monthOptions(ctx.mes);
  const returnTo = buildReturnTo(ctx.mes, carteira);
  const feedback = safeMessage(msg);

  return (
    <>
      <PageHead
        eyebrow="Conciliação inteligente"
        title="Extrato x contas a pagar"
        description="Valide sugestões por score, concilie manualmente sem trava de competência, marque divergências e alimente o aprendizado operacional do FIN."
      >
        <form className="row" action="/app/conciliacao">
          {carteira !== "all" ? <input type="hidden" name="carteira" value={carteira} /> : null}
          <select className="select" name="mes" defaultValue={ctx.mes} aria-label="Competência da conciliação">
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
          <button className="button secondary" type="submit">
            Aplicar
          </button>
        </form>
      </PageHead>

      {feedback ? (
        <div className={`alert ${status === "ok" ? "success" : "danger"}`} style={{ marginBottom: 14 }}>
          {feedback}
        </div>
      ) : null}

      <section className="grid-4">
        <div className="card stat">
          <span className="stat-label">Saídas abertas</span>
          <span className="big">{ctx.resumo.movimentosAbertos}</span>
          <span className="muted">{currency(ctx.resumo.valorAbertoExtrato)}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Sugestões do mês</span>
          <span className="big">{ctx.resumo.contasAbertas}</span>
          <span className="muted">{currency(ctx.resumo.valorAbertoContas)}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Manual disponível</span>
          <span className="big">{ctx.resumo.contasManuaisAbertas}</span>
          <span className="muted">todas abertas da carteira</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Motor inteligente</span>
          <span className="big">{ctx.resumo.sugestoesFortes}</span>
          <span className="muted">{ctx.resumo.sugestoes} sugestão(ões) úteis · {ctx.resumo.aprendizados} aprendizado(s)</span>
        </div>
      </section>

      <div style={{ height: 14 }} />

      <section className="card stack">
        <div className="row">
          <div>
            <h2>Cockpit de conciliação</h2>
            <p className="muted">
              Score mínimo {ctx.regras.sugestaoMinima}%. A sugestão automática usa a competência selecionada; a conciliação manual usa todas as contas abertas da carteira.
            </p>
          </div>
          <div className="row">
            {ctx.resumo.arredondamentos ? <span className="badge success">{ctx.resumo.arredondamentos} arred.</span> : null}
            {ctx.resumo.divergentes ? <span className="badge warning">{ctx.resumo.divergentes} divergente(s)</span> : null}
          </div>
        </div>

        <div className="grid-4">
          <div className="soft-card">
            <span className="stat-label">Pendentes</span>
            <div className="big">{ctx.resumo.movimentosAbertos}</div>
          </div>
          <div className="soft-card">
            <span className="stat-label">Com sugestão</span>
            <div className="big">{ctx.resumo.sugestoes}</div>
          </div>
          <div className="soft-card">
            <span className="stat-label">Divergentes</span>
            <div className="big">{ctx.resumo.divergentes}</div>
          </div>
          <div className="soft-card">
            <span className="stat-label">Conciliadas</span>
            <div className="big">{ctx.resumo.conciliadas}</div>
          </div>
        </div>
      </section>

      <div style={{ height: 14 }} />

      <section className="card stack">
        <div className="row">
          <div>
            <h2>Fila inteligente</h2>
            <p className="muted">
              Quando não houver match confiável, a seleção manual continua disponível. Isso evita travamento operacional.
            </p>
          </div>
          <span className="badge">Dif. aberta {currency(ctx.resumo.diferencaAberta)}</span>
        </div>

        <div className="grid-2">
          {ctx.sugestoes.length ? (
            ctx.sugestoes.map(({ movimentacao, candidato, score, diferenca, arredondamento, forte, motivos, candidatos, manualOptions, aprendizados }: any) => {
              const hasManualOptions = manualOptions.length > 0;

              return (
                <article className="item" key={movimentacao.id}>
                  <div className="row">
                    <div className="card-title">Saída do extrato</div>
                    <span className={candidato ? scoreClass(score, forte) : movimentacao.status_conciliacao === "divergente" ? "badge warning" : "badge"}>
                      {candidato ? `${score}% ${forte ? "forte" : "compatível"}` : movimentacao.status_label}
                    </span>
                  </div>

                  <div className="item-main">
                    <div>
                      <div className="value">{movimentacao.descricao || "Movimentação sem descrição"}</div>
                      <div className="muted">
                        {dateBR(movimentacao.data)} · {movimentacao.categorias?.nome || "sem categoria"} · {movimentacao.contas_financeiras?.nome || "sem conta"}
                      </div>
                      {movimentacao.observacao_conciliacao ? <p className="input-note">Obs.: {movimentacao.observacao_conciliacao}</p> : null}
                    </div>
                    <span className="badge danger">{currency(movimentacao.valor)}</span>
                  </div>

                  {candidato ? (
                    <div className="item soft">
                      <div className="item-main">
                        <div>
                          <div className="value">{contaLabel(candidato)}</div>
                          <div className="muted">
                            {candidato.fornecedor || candidato.pessoas?.nome || "sem fornecedor"} · venc. {dateBR(candidato.vencimento)}
                          </div>
                          <p className="input-note">Motivos: {motivos.length ? motivos.join(", ") : "compatibilidade geral"}</p>
                        </div>
                        <div className="stack" style={{ justifyItems: "end" }}>
                          <span className="badge">{currency(candidato.valor)}</span>
                          <span className={diffClass(diferenca)}>{diffLabel(diferenca, arredondamento)}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="alert warning">
                      Nenhuma sugestão automática confiável. Selecione uma conta manualmente abaixo ou marque como divergência.
                    </div>
                  )}

                  {aprendizados.length ? (
                    <div className="soft-card">
                      <div className="section-label">Sugestões frequentes</div>
                      <div className="stack" style={{ marginTop: 8 }}>
                        {aprendizados.map((item: any) => (
                          <div className="row" key={item.id}>
                            <span className="muted">{item.fornecedor || item.conta_descricao || "Padrão aprendido"}</span>
                            <span className="badge">{item.score}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="stack">
                    {candidato ? (
                      <form action={conciliarMovimentacaoContaPagar} className="form">
                        <input type="hidden" name="return_to" value={returnTo} />
                        <input type="hidden" name="movimentacao_id" value={movimentacao.id} />
                        <input type="hidden" name="conta_pagar_id" value={candidato.id} />
                        <input type="hidden" name="score_conciliacao" value={score} />
                        <button className="button" type="submit">
                          {arredondamento ? "Confirmar sugestão com arredondamento" : "Conciliar sugerida"}
                        </button>
                      </form>
                    ) : null}

                    <form action={conciliarMovimentacaoContaPagar} className="form-grid">
                      <input type="hidden" name="return_to" value={returnTo} />
                      <input type="hidden" name="movimentacao_id" value={movimentacao.id} />
                      <select className="select" name="conta_pagar_id" defaultValue="" required disabled={!hasManualOptions}>
                        <option value="" disabled>
                          {hasManualOptions ? "Selecionar conta manualmente..." : "Nenhuma conta aberta disponível"}
                        </option>
                        {manualOptions.map(({ conta, score: candidateScore, diferenca: candidateDiff, arredondamento: candidateArredondamento }: any) => (
                          <option key={conta.id} value={conta.id}>
                            {candidateScore}% · {dateBR(conta.vencimento)} · {contaLabel(conta)} · {currency(conta.valor)} · {candidateArredondamento ? "arred." : currency(candidateDiff)}
                          </option>
                        ))}
                      </select>
                      <button className="button secondary" type="submit" disabled={!hasManualOptions}>
                        Conciliar manual
                      </button>
                    </form>

                    {candidatos.length ? (
                      <details className="soft-card">
                        <summary className="section-label">Ver até 10 candidatos ranqueados</summary>
                        <div className="stack" style={{ marginTop: 10 }}>
                          {candidatos.map(({ conta, score: candidateScore, diferenca: candidateDiff, arredondamento: candidateArredondamento }: any) => (
                            <div className="row" key={conta.id}>
                              <span className="muted">{dateBR(conta.vencimento)} · {contaLabel(conta)}</span>
                              <span className={scoreClass(candidateScore)}>{candidateScore}% · {candidateArredondamento ? "arred." : currency(candidateDiff)}</span>
                            </div>
                          ))}
                        </div>
                      </details>
                    ) : null}

                    <div className="form-grid">
                      <form action={marcarMovimentacaoDivergente} className="form">
                        <input type="hidden" name="return_to" value={returnTo} />
                        <input type="hidden" name="movimentacao_id" value={movimentacao.id} />
                        <input type="hidden" name="motivo" value="Divergência apontada na análise de conciliação." />
                        <button className="button secondary" type="submit">
                          Marcar divergência
                        </button>
                      </form>
                      <form action={desconsiderarMovimentacaoConciliacao} className="form">
                        <input type="hidden" name="return_to" value={returnTo} />
                        <input type="hidden" name="movimentacao_id" value={movimentacao.id} />
                        <input type="hidden" name="motivo" value="Movimentação desconsiderada na conciliação." />
                        <button className="button ghost" type="submit">
                          Desconsiderar
                        </button>
                      </form>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="card soft">
              <p className="muted">Nada pendente para conciliar nessa competência.</p>
            </div>
          )}
        </div>
      </section>

      <div style={{ height: 14 }} />

      <section className="card stack">
        <div className="row">
          <div>
            <h2>Conciliações confirmadas</h2>
            <p className="muted">Vínculos já aplicados entre extrato e contas a pagar. Dá para desfazer sem apagar o histórico financeiro.</p>
          </div>
          <div className="row">
            <span className="badge success">{ctx.conciliadas.length} vínculo(s)</span>
            {ctx.resumo.diferencaConfirmada ? <span className="badge warning">Dif. {currency(ctx.resumo.diferencaConfirmada)}</span> : null}
          </div>
        </div>

        <div className="list">
          {ctx.conciliadas.length ? (
            ctx.conciliadas.map((mov: any) => (
              <article className="item" key={mov.id}>
                <div className="item-main">
                  <div>
                    <div className="value">{mov.descricao || "Movimentação sem descrição"}</div>
                    <div className="muted">
                      {dateBR(mov.data)} · {mov.contas_pagar?.descricao || "conta vinculada"} · {mov.contas_pagar?.fornecedor || "sem fornecedor"}
                    </div>
                    {mov.observacao_conciliacao ? <p className="input-note">{mov.observacao_conciliacao}</p> : null}
                  </div>
                  <div className="stack" style={{ justifyItems: "end" }}>
                    <span className="badge success">{currency(mov.valor_conciliado || mov.valor)}</span>
                    {Number(mov.divergencia_conciliacao || 0) !== 0 ? (
                      <span className="badge warning">Dif. {currency(mov.divergencia_conciliacao)}</span>
                    ) : null}
                  </div>
                </div>
                <form action={desfazerConciliacao}>
                  <input type="hidden" name="return_to" value={returnTo} />
                  <input type="hidden" name="movimentacao_id" value={mov.id} />
                  <button className="button secondary" type="submit">
                    Desfazer conciliação
                  </button>
                </form>
              </article>
            ))
          ) : (
            <p className="muted">Nenhuma conciliação confirmada nessa competência.</p>
          )}
        </div>
      </section>
    </>
  );
}
