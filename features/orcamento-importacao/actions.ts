"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/server";
import { ymFromDate } from "@/features/contas-pagar/queries";
import { assertCompetenciaAberta, registrarAuditoriaFinanceira } from "@/lib/financeiro/competencia";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeKey(value: string) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeMoney(raw: string) {
  const value = String(raw || "").replace(/R\$/gi, "").replace(/\s/g, "").trim();
  if (!value) return 0;
  if (value.includes(",")) return Number(value.replace(/\./g, "").replace(",", "."));
  return Number(value);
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
  return out.map((value) => value.replace(/^"|"$/g, "").trim());
}

function parseSpreadsheetRows(headersRaw: string[], dataRows: string[][]) {
  const headers = headersRaw.map(normalizeKey);
  const indexOf = (...names: string[]) => headers.findIndex((header) => names.map(normalizeKey).includes(header));

  const idxCompetencia = indexOf("competencia", "mês", "mes", "referencia", "referência");
  const idxCategoria = indexOf("categoria", "categoria financeira");
  const idxCentro = indexOf("centro", "centro de custo", "centro custo");
  const idxDescricao = indexOf("descricao", "descrição", "historico", "histórico", "item");
  const idxValor = indexOf("valor", "valor previsto", "previsto");
  const idxTipo = indexOf("tipo", "entrada saida", "receita despesa");

  return dataRows.map((cols, index) => {
    const rawCompetencia = idxCompetencia >= 0 ? cols[idxCompetencia] || "" : "";
    const competencia = rawCompetencia ? ymFromDate(String(rawCompetencia).slice(0, 7)) : "";
    const tipoRaw = idxTipo >= 0 ? normalizeKey(cols[idxTipo] || "despesa") : "despesa";
    const tipo = tipoRaw.includes("receita") || tipoRaw.includes("entrada") ? "receita" : "despesa";

    return {
      linha: index + 2,
      competencia,
      categoria_nome: idxCategoria >= 0 ? cols[idxCategoria] || "" : "",
      centro_nome: idxCentro >= 0 ? cols[idxCentro] || "" : "",
      descricao: idxDescricao >= 0 ? cols[idxDescricao] || "" : "",
      valor_previsto: normalizeMoney(idxValor >= 0 ? cols[idxValor] || "0" : "0"),
      tipo,
      raw: cols,
    };
  });
}

function parseCsv(content: string) {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = splitCsvLine(lines[0], delimiter);
  const dataRows = lines.slice(1).map((line) => splitCsvLine(line, delimiter));
  return parseSpreadsheetRows(headers, dataRows);
}

async function parseArquivoOrcamento(file: File) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, raw: false, defval: "" }) as string[][];
    const cleanRows = rows
      .map((row) => row.map((cell) => String(cell || "").trim()))
      .filter((row) => row.some(Boolean));
    if (cleanRows.length < 2) return [];
    return parseSpreadsheetRows(cleanRows[0], cleanRows.slice(1));
  }

  const content = await file.text();
  return parseCsv(content);
}

async function ensureOrcamento(supabase: Awaited<ReturnType<typeof createClient>>, carteiraId: string, ym: string) {
  const [ano, mes] = ym.split("-").map(Number);
  const existing = await supabase.from("orcamentos").select("id").eq("carteira_id", carteiraId).eq("ano", ano).eq("mes", mes).maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data?.id) return existing.data.id as string;

  const inserted = await supabase.from("orcamentos").insert({ carteira_id: carteiraId, ano, mes }).select("id").single();
  if (inserted.error) throw new Error(inserted.error.message);
  return inserted.data.id as string;
}

export async function criarPreviewImportacaoOrcamento(formData: FormData) {
  const supabase = await createClient();
  const carteiraId = text(formData, "carteira_id");
  const mes = ymFromDate(text(formData, "mes"));
  const modo = text(formData, "modo") || "mesclar";
  const file = formData.get("arquivo");

  if (!carteiraId) throw new Error("Selecione uma carteira para importar o orçamento.");
  if (!(file instanceof File) || !file.size) throw new Error("Selecione um arquivo XLSX ou CSV de previsão orçamentária.");

  await assertCompetenciaAberta(supabase, carteiraId, mes, "importar previsão orçamentária");

  const rows = await parseArquivoOrcamento(file);
  if (!rows.length) throw new Error("Não encontrei linhas válidas no arquivo. Confira o cabeçalho do modelo.");

  const [{ data: categorias, error: catError }, { data: centros, error: centroError }] = await Promise.all([
    supabase.from("categorias").select("id,nome,tipo,carteira_id"),
    supabase.from("centros_custo").select("id,nome,carteira_id"),
  ]);
  if (catError) throw new Error(catError.message);
  if (centroError) throw new Error(centroError.message);

  const categoriasMap = new Map<string, any>();
  for (const categoria of categorias || []) {
    if (!categoria.carteira_id || categoria.carteira_id === carteiraId) {
      categoriasMap.set(`${normalizeKey(categoria.nome)}|${categoria.tipo || ""}`, categoria);
      categoriasMap.set(`${normalizeKey(categoria.nome)}|`, categoria);
    }
  }

  const centrosMap = new Map<string, any>();
  for (const centro of centros || []) {
    if (!centro.carteira_id || centro.carteira_id === carteiraId) centrosMap.set(normalizeKey(centro.nome), centro);
  }

  const { data: userData } = await supabase.auth.getUser();
  const importacao = await supabase
    .from("importacoes_orcamento")
    .insert({
      carteira_id: carteiraId,
      competencia: `${mes}-01`,
      nome_arquivo: file.name,
      modo,
      status: "preview",
      criado_por: userData.user?.id || null,
    })
    .select("id")
    .single();
  if (importacao.error) throw new Error(importacao.error.message);

  const itens = rows.map((row) => {
    const competenciaFinal = row.competencia || mes;
    const categoria = categoriasMap.get(`${normalizeKey(row.categoria_nome)}|${row.tipo}`) || categoriasMap.get(`${normalizeKey(row.categoria_nome)}|`) || null;
    const centro = row.centro_nome ? centrosMap.get(normalizeKey(row.centro_nome)) || null : null;
    const erros: string[] = [];

    if (competenciaFinal !== mes) erros.push(`Competência da linha (${competenciaFinal}) diferente do filtro (${mes}).`);
    if (!row.categoria_nome) erros.push("Categoria não informada.");
    if (row.categoria_nome && !categoria) erros.push(`Categoria não encontrada: ${row.categoria_nome}.`);
    if (row.centro_nome && !centro) erros.push(`Centro de custo não encontrado: ${row.centro_nome}.`);
    if (!Number.isFinite(row.valor_previsto) || row.valor_previsto <= 0) erros.push("Valor previsto inválido.");

    return {
      importacao_id: importacao.data.id,
      linha: row.linha,
      competencia: `${competenciaFinal}-01`,
      categoria_nome: row.categoria_nome || null,
      centro_nome: row.centro_nome || null,
      descricao: row.descricao || row.categoria_nome || null,
      tipo: row.tipo,
      valor_previsto: row.valor_previsto || 0,
      categoria_id: categoria?.id || null,
      centro_id: centro?.id || null,
      status: erros.length ? "erro" : "valido",
      erro: erros.join(" ") || null,
      raw: row.raw,
    };
  });

  const insertItens = await supabase.from("importacoes_orcamento_itens").insert(itens);
  if (insertItens.error) throw new Error(insertItens.error.message);

  await registrarAuditoriaFinanceira(supabase, {
    carteiraId,
    entidade: "importacoes_orcamento",
    entidadeId: importacao.data.id,
    acao: "preview_importacao_orcamento",
    depois: { arquivo: file.name, linhas: itens.length, modo, competencia: mes },
  });

  redirect(`/app/orcamento/importar/${importacao.data.id}`);
}

export async function confirmarImportacaoOrcamento(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  if (!id) throw new Error("Importação não informada.");

  const { data: importacao, error: impError } = await supabase
    .from("importacoes_orcamento")
    .select("*")
    .eq("id", id)
    .single();
  if (impError) throw new Error(impError.message);
  if (!importacao) throw new Error("Importação não encontrada.");
  if (importacao.status === "confirmada") throw new Error("Esta importação já foi confirmada.");

  const ym = ymFromDate(String(importacao.competencia).slice(0, 7));
  await assertCompetenciaAberta(supabase, importacao.carteira_id, ym, "confirmar previsão orçamentária");

  const { data: itens, error: itensError } = await supabase
    .from("importacoes_orcamento_itens")
    .select("*")
    .eq("importacao_id", id)
    .eq("status", "valido")
    .order("linha");
  if (itensError) throw new Error(itensError.message);
  if (!(itens || []).length) throw new Error("Não há itens válidos para confirmar.");

  const orcamentoId = await ensureOrcamento(supabase, importacao.carteira_id, ym);

  if (importacao.modo === "substituir") {
    const deleted = await supabase.from("orcamento_itens").delete().eq("orcamento_id", orcamentoId);
    if (deleted.error) throw new Error(deleted.error.message);
  }

  let aplicados = 0;
  for (const item of itens || []) {
    const payload = {
      orcamento_id: orcamentoId,
      categoria_id: item.categoria_id,
      centro_id: item.centro_id,
      tipo: item.tipo || "despesa",
      valor_previsto: Number(item.valor_previsto || 0),
    };

    if (importacao.modo === "atualizar") {
      let query = supabase
        .from("orcamento_itens")
        .select("id")
        .eq("orcamento_id", orcamentoId)
        .eq("tipo", payload.tipo)
        .eq("categoria_id", payload.categoria_id);
      query = payload.centro_id ? query.eq("centro_id", payload.centro_id) : query.is("centro_id", null);
      const existing = await query.maybeSingle();
      if (existing.error) throw new Error(existing.error.message);
      if (existing.data?.id) {
        const updated = await supabase.from("orcamento_itens").update({ valor_previsto: payload.valor_previsto }).eq("id", existing.data.id);
        if (updated.error) throw new Error(updated.error.message);
      } else {
        const inserted = await supabase.from("orcamento_itens").insert(payload);
        if (inserted.error) throw new Error(inserted.error.message);
      }
    } else {
      const inserted = await supabase.from("orcamento_itens").insert(payload);
      if (inserted.error) throw new Error(inserted.error.message);
    }
    aplicados++;
  }

  const update = await supabase
    .from("importacoes_orcamento")
    .update({ status: "confirmada", confirmado_em: new Date().toISOString() })
    .eq("id", id);
  if (update.error) throw new Error(update.error.message);

  await registrarAuditoriaFinanceira(supabase, {
    carteiraId: importacao.carteira_id,
    entidade: "importacoes_orcamento",
    entidadeId: id,
    acao: "confirmar_importacao_orcamento",
    depois: { aplicados, modo: importacao.modo, competencia: ym },
  });

  revalidatePath("/app/orcamento");
  revalidatePath("/app/orcamento/importar");
  revalidatePath("/app/cockpit");
  redirect(`/app/orcamento?carteira=${importacao.carteira_id}&mes=${ym}`);
}

export async function cancelarImportacaoOrcamento(formData: FormData) {
  const supabase = await createClient();
  const id = text(formData, "id");
  if (!id) throw new Error("Importação não informada.");

  const { data: importacao, error } = await supabase.from("importacoes_orcamento").select("carteira_id,status").eq("id", id).single();
  if (error) throw new Error(error.message);
  if (importacao.status === "confirmada") throw new Error("Importação confirmada não pode ser cancelada.");

  const update = await supabase.from("importacoes_orcamento").update({ status: "cancelada" }).eq("id", id);
  if (update.error) throw new Error(update.error.message);

  await registrarAuditoriaFinanceira(supabase, {
    carteiraId: importacao.carteira_id,
    entidade: "importacoes_orcamento",
    entidadeId: id,
    acao: "cancelar_importacao_orcamento",
  });

  revalidatePath("/app/orcamento/importar");
  redirect("/app/orcamento/importar");
}
