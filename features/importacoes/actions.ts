"use server";

import { createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assertCompetenciaAberta } from "@/lib/financeiro/competencia";

type Regra = { id: string; termo: string; categoria_id: string | null; centro_id: string | null };

type ParsedRow = {
  data: string;
  descricao: string;
  valor: number;
  tipo: "entrada" | "saida";
};

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeMoney(raw: string) {
  const cleaned = String(raw || "").replace(/R\$/gi, "").replace(/\s/g, "").trim();
  if (!cleaned) return 0;
  if (cleaned.includes(",")) return Number(cleaned.replace(/\./g, "").replace(",", "."));
  return Number(cleaned);
}

function normalizeDate(raw: string) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const br = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  return "";
}

function splitCsvLine(line: string, delimiter: string) {
  const out: string[] = [];
  let current = "";
  let quoted = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];
    if (char === '"' && quoted && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      out.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  out.push(current.trim());
  return out.map((v) => v.replace(/^"|"$/g, ""));
}

function parseCsv(content: string): ParsedRow[] {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = splitCsvLine(lines[0], delimiter).map((h) => h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));

  const idxData = headers.findIndex((h) => ["data", "dt", "date"].includes(h));
  const idxDescricao = headers.findIndex((h) => ["descricao", "historico", "lancamento", "memo", "description"].includes(h));
  const idxValor = headers.findIndex((h) => ["valor", "amount", "vlr"].includes(h));
  const idxTipo = headers.findIndex((h) => ["tipo", "type", "entrada_saida"].includes(h));

  if (idxData < 0 || idxDescricao < 0 || idxValor < 0) return [];

  return lines.slice(1).map((line) => {
    const cols = splitCsvLine(line, delimiter);
    const valorOriginal = normalizeMoney(cols[idxValor] || "0");
    const tipoRaw = idxTipo >= 0 ? (cols[idxTipo] || "").toLowerCase() : "";
    const tipo = tipoRaw.includes("entrada") || tipoRaw.includes("receita") || valorOriginal > 0 ? "entrada" : "saida";
    return {
      data: normalizeDate(cols[idxData] || ""),
      descricao: cols[idxDescricao] || "Sem descrição",
      valor: Math.abs(valorOriginal),
      tipo,
    } as ParsedRow;
  }).filter((row) => row.data && row.descricao && Number.isFinite(row.valor) && row.valor > 0);
}

function parseOfx(content: string): ParsedRow[] {
  const blocks = content.split(/<STMTTRN>/i).slice(1);
  return blocks.map((block) => {
    const date = block.match(/<DTPOSTED>([^<\r\n]+)/i)?.[1]?.slice(0, 8) || "";
    const amount = normalizeMoney(block.match(/<TRNAMT>([^<\r\n]+)/i)?.[1] || "0");
    const memo = block.match(/<MEMO>([^<\r\n]+)/i)?.[1] || block.match(/<NAME>([^<\r\n]+)/i)?.[1] || "Sem descrição";
    return {
      data: date ? `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}` : "",
      descricao: memo.trim(),
      valor: Math.abs(amount),
      tipo: amount >= 0 ? "entrada" : "saida",
    } as ParsedRow;
  }).filter((row) => row.data && row.valor > 0);
}

function hashRow(row: ParsedRow, carteiraId: string, contaId: string) {
  return createHash("sha256")
    .update([carteiraId, contaId || "sem-conta", row.data, row.descricao.toLowerCase().trim(), row.valor.toFixed(2), row.tipo].join("|"))
    .digest("hex");
}

function detectFornecedor(descricao: string) {
  return descricao
    .replace(/pagamento|pix|ted|doc|debito|débito|cartao|cartão|transferencia|transferência/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || null;
}

function aplicarRegra(row: ParsedRow, regras: Regra[]) {
  const texto = row.descricao.toLowerCase();
  return regras.find((regra) => texto.includes(regra.termo.toLowerCase().trim())) || null;
}

function daysBetween(a: string, b: string) {
  return Math.abs((new Date(`${a}T00:00:00`).getTime() - new Date(`${b}T00:00:00`).getTime()) / 86400000);
}

function scoreContaPagar(row: ParsedRow, conta: any) {
  let score = 0;
  const desc = row.descricao.toLowerCase();
  const fornecedor = String(conta.fornecedor || conta.descricao || "").toLowerCase();
  const diff = Math.abs(Number(conta.valor || 0) - row.valor);
  const diffPct = row.valor ? diff / row.valor : 1;
  const dataBase = conta.vencimento || conta.competencia;

  if (fornecedor && desc.includes(fornecedor.split(" ")[0])) score += 35;
  if (diff <= 1) score += 40;
  else if (diffPct <= 0.03) score += 28;
  else if (diffPct <= 0.08) score += 12;
  if (dataBase) {
    const days = daysBetween(row.data, String(dataBase).slice(0, 10));
    if (days <= 3) score += 20;
    else if (days <= 10) score += 10;
  }
  return Math.min(100, score);
}

async function buscarContaPagarCompativel(supabase: Awaited<ReturnType<typeof createClient>>, row: ParsedRow, carteiraId: string) {
  if (row.tipo !== "saida") return null;
  const data = new Date(`${row.data}T00:00:00`);
  const inicio = new Date(data);
  inicio.setDate(inicio.getDate() - 15);
  const fim = new Date(data);
  fim.setDate(fim.getDate() + 15);

  const { data: contas, error } = await supabase
    .from("contas_pagar")
    .select("id, descricao, fornecedor, valor, vencimento, competencia, status")
    .eq("carteira_id", carteiraId)
    .not("status", "in", "(pago,conciliado,cancelado)")
    .gte("vencimento", inicio.toISOString().slice(0, 10))
    .lte("vencimento", fim.toISOString().slice(0, 10))
    .limit(50);

  if (error) throw new Error(error.message);

  const ranked = (contas || []).map((conta: any) => ({ conta, score: scoreContaPagar(row, conta) })).sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (!best || best.score < 45) return null;
  return {
    id: best.conta.id,
    descricao: best.conta.descricao,
    valor: best.conta.valor,
    vencimento: best.conta.vencimento,
    score: best.score,
  };
}

async function getCentroPadraoDaCategoria(supabase: Awaited<ReturnType<typeof createClient>>, categoriaId: string | null) {
  if (!categoriaId) return null;
  const { data, error } = await supabase.from("categorias").select("centro_id").eq("id", categoriaId).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.centro_id || null;
}

async function upsertMovimentacaoDeItem(supabase: Awaited<ReturnType<typeof createClient>>, item: any, categoriaId?: string | null, centroId?: string | null) {
  const categoriaFinal = categoriaId ?? item.categoria_id ?? null;
  const centroFinal = centroId ?? item.centro_id ?? null;

  if (!categoriaFinal) {
    throw new Error("Selecione uma categoria antes de confirmar o lançamento.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("movimentacoes")
    .select("id, hash_transacao")
    .eq("hash_transacao", item.hash_transacao)
    .maybeSingle();
  if (existingError) throw new Error(existingError.message);
  if (existing) return existing;

  const { data: inserted, error } = await supabase
    .from("movimentacoes")
    .insert({
      carteira_id: item.carteira_id,
      conta_id: item.conta_id,
      data: item.data,
      descricao: item.descricao,
      valor: item.valor,
      tipo: item.tipo,
      categoria_id: categoriaFinal,
      centro_id: centroFinal,
      hash_transacao: item.hash_transacao,
      status_conciliacao: item.acao_conciliacao === "conciliar_conta" ? "sugerido" : "nao_conciliado",
    })
    .select("id, hash_transacao")
    .single();

  if (error) throw new Error(error.message);
  return inserted;
}

async function conciliarContaPagar(supabase: Awaited<ReturnType<typeof createClient>>, item: any, movimentacaoId: string, contaPagarId: string) {
  const valorPago = Math.abs(Number(item.valor || 0));
  const now = new Date().toISOString();

  const { error: cpError } = await supabase
    .from("contas_pagar")
    .update({
      status: "conciliado",
      valor_pago: valorPago,
      data_pagamento: item.data,
      movimentacao_id: movimentacaoId,
      importacao_item_id: item.id,
      conciliado_em: now,
    })
    .eq("id", contaPagarId);
  if (cpError) throw new Error(cpError.message);

  const { error: movError } = await supabase
    .from("movimentacoes")
    .update({
      conta_pagar_id: contaPagarId,
      valor_conciliado: valorPago,
      status_conciliacao: "conciliado",
      conciliado_em: now,
    })
    .eq("id", movimentacaoId);
  if (movError) throw new Error(movError.message);
}

async function criarContaPagarPaga(supabase: Awaited<ReturnType<typeof createClient>>, item: any, movimentacaoId: string, categoriaId: string | null, centroId: string | null) {
  const { data, error } = await supabase
    .from("contas_pagar")
    .insert({
      carteira_id: item.carteira_id,
      conta_id: item.conta_id,
      descricao: item.descricao,
      fornecedor: item.fornecedor_detectado,
      valor: Math.abs(Number(item.valor || 0)),
      valor_pago: Math.abs(Number(item.valor || 0)),
      vencimento: item.data,
      competencia: `${String(item.data).slice(0, 7)}-01`,
      categoria_id: categoriaId,
      centro_id: centroId,
      status: "conciliado",
      tipo_origem: "extrato",
      importacao_item_id: item.id,
      movimentacao_id: movimentacaoId,
      data_pagamento: item.data,
      conciliado_em: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await supabase
    .from("movimentacoes")
    .update({ conta_pagar_id: data.id, valor_conciliado: Math.abs(Number(item.valor || 0)), status_conciliacao: "conciliado", conciliado_em: new Date().toISOString() })
    .eq("id", movimentacaoId);
}

async function atualizarTotaisImportacao(supabase: Awaited<ReturnType<typeof createClient>>, importacaoId: string) {
  const { data: itens, error } = await supabase
    .from("importacao_extrato_itens")
    .select("status")
    .eq("importacao_id", importacaoId);

  if (error) throw new Error(error.message);

  const totalImportadas = (itens || []).filter((item: any) => item.status === "importado").length;
  const totalIgnoradas = (itens || []).filter((item: any) => item.status === "ignorado").length;
  const totalDuplicadas = (itens || []).filter((item: any) => item.status === "duplicado").length;
  const pendentes = (itens || []).filter((item: any) => item.status === "novo").length;

  const payload: Record<string, any> = {
    total_importadas: totalImportadas,
    total_ignoradas: totalIgnoradas,
    total_duplicadas: totalDuplicadas,
  };

  if (pendentes === 0) {
    payload.status = "confirmada";
    payload.confirmado_em = new Date().toISOString();
  }

  const { error: updateError } = await supabase
    .from("importacoes_extrato")
    .update(payload)
    .eq("id", importacaoId);

  if (updateError) throw new Error(updateError.message);
}

export async function gerarPreviewImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const carteira_id = getText(formData, "carteira_id");
  const conta_id = getText(formData, "conta_id") || null;
  const file = formData.get("arquivo");

  if (!carteira_id) throw new Error("Selecione a carteira.");
  if (!(file instanceof File) || !file.size) throw new Error("Envie um arquivo CSV ou OFX.");

  const nomeArquivo = file.name || "extrato";
  const ext = nomeArquivo.split(".").pop()?.toLowerCase() || "csv";
  const content = new TextDecoder("utf-8").decode(await file.arrayBuffer());
  const rows = ext === "ofx" ? parseOfx(content) : parseCsv(content);

  if (!rows.length) {
    throw new Error("Não encontrei lançamentos válidos. CSV esperado: data;descricao;valor;tipo opcional.");
  }
  for (const competencia of Array.from(new Set(rows.map((row) => row.data.slice(0, 7))))) {
    await assertCompetenciaAberta(supabase, carteira_id, competencia, "importar extrato");
  }

  const { data: regras, error: regrasError } = await supabase
    .from("regras_categorizacao")
    .select("id, termo, categoria_id, centro_id")
    .or(`carteira_id.eq.${carteira_id},carteira_id.is.null`)
    .eq("ativo", true);
  if (regrasError) throw new Error(regrasError.message);

  const hashes = rows.map((row) => hashRow(row, carteira_id, conta_id || ""));
  const { data: existentes, error: existentesError } = await supabase
    .from("movimentacoes")
    .select("hash_transacao")
    .in("hash_transacao", hashes);
  if (existentesError) throw new Error(existentesError.message);

  const existentesSet = new Set((existentes || []).map((x: any) => x.hash_transacao));

  const { data: importacao, error: importacaoError } = await supabase
    .from("importacoes_extrato")
    .insert({
      carteira_id,
      conta_id,
      nome_arquivo: nomeArquivo,
      tipo_arquivo: ext,
      status: "preview",
      total_linhas: rows.length,
      total_duplicadas: hashes.filter((h) => existentesSet.has(h)).length,
    })
    .select("id")
    .single();
  if (importacaoError) throw new Error(importacaoError.message);

  const itens: any[] = [];
  for (const row of rows) {
    const regra = aplicarRegra(row, (regras || []) as Regra[]);
    const hash_transacao = hashRow(row, carteira_id, conta_id || "");
    const repeticaoProvavel = row.tipo === "saida" && /mensalidade|aluguel|salario|salário|contador|software|internet|energia|condominio|condomínio|honorarios|honorários|comissao|comissão|vt|vale transporte/i.test(row.descricao);
    const candidato = await buscarContaPagarCompativel(supabase, row, carteira_id);

    itens.push({
      importacao_id: importacao.id,
      carteira_id,
      conta_id,
      data: row.data,
      descricao: row.descricao,
      valor: row.valor,
      tipo: row.tipo,
      hash_transacao,
      categoria_id: regra?.categoria_id || null,
      centro_id: regra?.centro_id || null,
      regra_id: regra?.id || null,
      status: existentesSet.has(hash_transacao) ? "duplicado" : "novo",
      sugestao: candidato ? "Conta a pagar compatível encontrada" : regra ? "Regra aplicada" : repeticaoProvavel ? "Possível recorrência/conta a pagar" : null,
      criar_conta_pagar: Boolean(repeticaoProvavel || candidato),
      criar_recorrencia: repeticaoProvavel,
      fornecedor_detectado: row.tipo === "saida" ? detectFornecedor(row.descricao) : null,
      acao_conciliacao: candidato ? "conciliar_conta" : "importar_movimentacao",
      candidato_conta_pagar_id: candidato?.id || null,
      candidato_confianca: candidato?.score || null,
      candidato_observacao: candidato ? `${candidato.descricao} · ${Number(candidato.valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} · venc. ${String(candidato.vencimento).slice(0, 10)}` : null,
    });
  }

  const { error: itensError } = await supabase.from("importacao_extrato_itens").insert(itens);
  if (itensError) throw new Error(itensError.message);

  revalidatePath("/app/importacoes");
  redirect(`/app/importacoes?importacao=${importacao.id}`);
}

export async function atualizarItemImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const itemId = getText(formData, "item_id");
  const importacaoId = getText(formData, "importacao_id");
  const carteiraId = getText(formData, "carteira_id");
  const categoriaId = getText(formData, "categoria_id") || null;
  const centroInformado = getText(formData, "centro_id") || null;
  const acaoConciliacao = getText(formData, "acao_conciliacao") || "importar_movimentacao";
  const contaPagarId = getText(formData, "conta_pagar_id") || getText(formData, "candidato_conta_pagar_id") || null;
  const criarRegra = getText(formData, "criar_regra") === "on";
  const termoRegra = getText(formData, "termo_regra");

  if (!itemId || !importacaoId) throw new Error("Item de importação inválido.");
  if (!categoriaId && !centroInformado && !criarRegra && !acaoConciliacao) throw new Error("Nada para salvar. Selecione categoria, centro, regra ou ação de conciliação.");
  if (criarRegra && !categoriaId) throw new Error("Para salvar uma regra, selecione uma categoria.");

  const centroId = centroInformado || await getCentroPadraoDaCategoria(supabase, categoriaId);
  const payload: Record<string, any> = { acao_conciliacao: acaoConciliacao };
  if (categoriaId) payload.categoria_id = categoriaId;
  if (centroId) payload.centro_id = centroId;
  if (contaPagarId) payload.conta_pagar_id = contaPagarId;
  if (categoriaId || centroId || contaPagarId) payload.sugestao = "Classificação/conciliação salva. Falta confirmar o lançamento.";

  const { error } = await supabase
    .from("importacao_extrato_itens")
    .update(payload)
    .eq("id", itemId)
    .eq("status", "novo");
  if (error) throw new Error(error.message);

  if (criarRegra && termoRegra && categoriaId) {
    const { error: regraError } = await supabase
      .from("regras_categorizacao")
      .upsert(
        { carteira_id: carteiraId || null, termo: termoRegra, categoria_id: categoriaId, centro_id: centroId, ativo: true },
        { onConflict: "carteira_id,termo" }
      );

    if (regraError) {
      const { error: insertError } = await supabase.from("regras_categorizacao").insert({ carteira_id: carteiraId || null, termo: termoRegra, categoria_id: categoriaId, centro_id: centroId, ativo: true });
      if (insertError) throw new Error(insertError.message);
    }
  }

  revalidatePath(`/app/importacoes?importacao=${importacaoId}`);
  revalidatePath("/app/importacoes");
}

export async function confirmarItemImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const itemId = getText(formData, "item_id");
  const importacaoId = getText(formData, "importacao_id");
  const carteiraId = getText(formData, "carteira_id");
  const categoriaId = getText(formData, "categoria_id") || null;
  const centroInformado = getText(formData, "centro_id") || null;
  const acaoConciliacao = getText(formData, "acao_conciliacao") || "importar_movimentacao";
  const contaPagarIdFromForm = getText(formData, "conta_pagar_id") || getText(formData, "candidato_conta_pagar_id") || null;
  const criarRegra = getText(formData, "criar_regra") === "on";
  const termoRegra = getText(formData, "termo_regra");

  if (!itemId || !importacaoId) throw new Error("Item de importação inválido.");
  if (!categoriaId) throw new Error("Selecione uma categoria antes de confirmar o lançamento.");
  if (criarRegra && !termoRegra) throw new Error("Informe o termo da regra automática.");

  const centroId = centroInformado || await getCentroPadraoDaCategoria(supabase, categoriaId);

  const { data: item, error: itemError } = await supabase
    .from("importacao_extrato_itens")
    .select("*")
    .eq("id", itemId)
    .eq("status", "novo")
    .single();
  if (itemError) throw new Error(itemError.message);
  await assertCompetenciaAberta(supabase, item.carteira_id, String(item.data).slice(0, 7), "confirmar importação");

  const movimentacao = await upsertMovimentacaoDeItem(supabase, { ...item, acao_conciliacao: acaoConciliacao }, categoriaId, centroId);
  const movimentacaoId = movimentacao?.id;

  if (acaoConciliacao === "conciliar_conta") {
    const contaPagarId = contaPagarIdFromForm || item.conta_pagar_id || item.candidato_conta_pagar_id;
    if (!contaPagarId) throw new Error("Selecione a conta a pagar para conciliar.");
    if (movimentacaoId) await conciliarContaPagar(supabase, item, movimentacaoId, contaPagarId);
  }

  if (acaoConciliacao === "criar_conta_paga" && movimentacaoId) {
    await criarContaPagarPaga(supabase, item, movimentacaoId, categoriaId, centroId);
  }

  const { error: updateError } = await supabase
    .from("importacao_extrato_itens")
    .update({
      categoria_id: categoriaId,
      centro_id: centroId,
      conta_pagar_id: contaPagarIdFromForm || item.conta_pagar_id || item.candidato_conta_pagar_id || null,
      acao_conciliacao: acaoConciliacao,
      status: "importado",
      sugestao: acaoConciliacao === "conciliar_conta" ? "Movimentação conciliada com conta a pagar" : acaoConciliacao === "criar_conta_paga" ? "Conta a pagar criada como paga" : "Lançamento confirmado e enviado para movimentações",
    })
    .eq("id", itemId);
  if (updateError) throw new Error(updateError.message);

  if (criarRegra && termoRegra) {
    const { error: regraError } = await supabase
      .from("regras_categorizacao")
      .upsert(
        { carteira_id: carteiraId || item.carteira_id || null, termo: termoRegra, categoria_id: categoriaId, centro_id: centroId, ativo: true },
        { onConflict: "carteira_id,termo" }
      );

    if (regraError) {
      const { error: insertError } = await supabase.from("regras_categorizacao").insert({ carteira_id: carteiraId || item.carteira_id || null, termo: termoRegra, categoria_id: categoriaId, centro_id: centroId, ativo: true });
      if (insertError) throw new Error(insertError.message);
    }
  }

  await atualizarTotaisImportacao(supabase, importacaoId);

  revalidatePath("/app/importacoes");
  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/pagar");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/cockpit");
}

export async function ignorarItemImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const itemId = getText(formData, "item_id");
  const importacaoId = getText(formData, "importacao_id");
  if (!itemId || !importacaoId) throw new Error("Item de importação inválido.");

  const { error } = await supabase
    .from("importacao_extrato_itens")
    .update({ status: "ignorado", sugestao: "Item ignorado na revisão" })
    .eq("id", itemId)
    .eq("status", "novo");
  if (error) throw new Error(error.message);

  await atualizarTotaisImportacao(supabase, importacaoId);
  revalidatePath("/app/importacoes");
}

export async function confirmarImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const importacaoId = getText(formData, "importacao_id");
  if (!importacaoId) throw new Error("Importação inválida.");

  const { data: itens, error } = await supabase
    .from("importacao_extrato_itens")
    .select("*")
    .eq("importacao_id", importacaoId)
    .eq("status", "novo")
    .not("categoria_id", "is", null);
  if (error) throw new Error(error.message);

  let importadas = 0;
  const idsImportados: string[] = [];

  for (const item of itens || []) {
    await assertCompetenciaAberta(supabase, item.carteira_id, String(item.data).slice(0, 7), "confirmar importação em lote");
    const centroId = item.centro_id || await getCentroPadraoDaCategoria(supabase, item.categoria_id);
    const movimentacao = await upsertMovimentacaoDeItem(supabase, item, item.categoria_id, centroId);
    const movimentacaoId = movimentacao?.id;

    if (item.acao_conciliacao === "conciliar_conta" && movimentacaoId) {
      const contaPagarId = item.conta_pagar_id || item.candidato_conta_pagar_id;
      if (contaPagarId) await conciliarContaPagar(supabase, item, movimentacaoId, contaPagarId);
    }

    if (item.acao_conciliacao === "criar_conta_paga" && movimentacaoId) {
      await criarContaPagarPaga(supabase, item, movimentacaoId, item.categoria_id, centroId);
    }

    idsImportados.push(item.id);
    importadas++;
  }

  if (idsImportados.length) {
    const { error: updateItensError } = await supabase
      .from("importacao_extrato_itens")
      .update({ status: "importado", sugestao: "Lançamento confirmado em lote" })
      .eq("importacao_id", importacaoId)
      .in("id", idsImportados);
    if (updateItensError) throw new Error(updateItensError.message);
  }

  await atualizarTotaisImportacao(supabase, importacaoId);

  const { data: aindaPendentes, error: pendentesError } = await supabase
    .from("importacao_extrato_itens")
    .select("id")
    .eq("importacao_id", importacaoId)
    .eq("status", "novo")
    .limit(1);
  if (pendentesError) throw new Error(pendentesError.message);

  if (importadas === 0 && (aindaPendentes || []).length) {
    throw new Error("Nenhum lançamento foi confirmado. Classifique pelo menos uma categoria antes de confirmar em lote.");
  }

  revalidatePath("/app/importacoes");
  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/pagar");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/cockpit");
}

export async function cancelarImportacaoExtrato(formData: FormData) {
  const supabase = await createClient();
  const importacaoId = getText(formData, "importacao_id");
  if (!importacaoId) throw new Error("Importação inválida.");
  const { error } = await supabase.from("importacoes_extrato").update({ status: "cancelada" }).eq("id", importacaoId);
  if (error) throw new Error(error.message);
  revalidatePath("/app/importacoes");
}
