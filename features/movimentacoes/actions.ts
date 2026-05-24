"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertMovimentacaoEditavel, registrarAuditoriaFinanceira } from "@/lib/financeiro/competencia";

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getCentroPadraoDaCategoria(supabase: Awaited<ReturnType<typeof createClient>>, categoriaId: string | null) {
  if (!categoriaId) return null;
  const { data, error } = await supabase.from("categorias").select("centro_id").eq("id", categoriaId).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.centro_id || null;
}

export async function atualizarMovimentacao(formData: FormData) {
  const supabase = await createClient();
  const id = getText(formData, "id");
  const categoriaId = getText(formData, "categoria_id") || null;
  const centroInformado = getText(formData, "centro_id") || null;
  const statusConciliacao = getText(formData, "status_conciliacao");
  const criarRegra = getText(formData, "criar_regra") === "on";
  const termoRegra = getText(formData, "termo_regra");
  const carteiraId = getText(formData, "carteira_id");

  if (!id) throw new Error("Movimentação inválida.");
  const movimentoOriginal = await assertMovimentacaoEditavel(supabase, id, "editar movimentações");
  if (criarRegra && !categoriaId) throw new Error("Para salvar uma regra, selecione uma categoria.");

  const centroId = centroInformado || await getCentroPadraoDaCategoria(supabase, categoriaId);
  const payload: Record<string, string> = {};
  if (categoriaId) payload.categoria_id = categoriaId;
  if (centroId) payload.centro_id = centroId;
  if (statusConciliacao) payload.status_conciliacao = statusConciliacao;

  if (Object.keys(payload).length > 0) {
    const { error } = await supabase.from("movimentacoes").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
    await registrarAuditoriaFinanceira(supabase, {
      carteiraId: movimentoOriginal.carteira_id,
      entidade: "movimentacao",
      entidadeId: id,
      acao: "movimentacao_atualizada",
      antes: movimentoOriginal,
      depois: payload,
    });
  }

  if (criarRegra && termoRegra && categoriaId) {
    const payload = {
      carteira_id: carteiraId || null,
      termo: termoRegra,
      categoria_id: categoriaId,
      centro_id: centroId,
      ativo: true,
    };

    const { error: regraError } = await supabase
      .from("regras_categorizacao")
      .upsert(payload, { onConflict: "carteira_id,termo" });

    if (regraError) {
      const { error: insertError } = await supabase.from("regras_categorizacao").insert(payload);
      if (insertError) throw new Error(insertError.message);
    }
  }

  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/cockpit");
}


export async function enviarMovimentacaoParaLixeira(formData: FormData) {
  const supabase = await createClient();
  const id = getText(formData, "id");
  const motivo = getText(formData, "motivo");

  if (!id) throw new Error("Movimentação inválida.");
  const movimentoOriginal = await assertMovimentacaoEditavel(supabase, id, "excluir movimentações");

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id || null;

  const { error } = await supabase
    .from("movimentacoes")
    .update({
      excluido_em: new Date().toISOString(),
      excluido_por: userId,
      exclusao_motivo: motivo || null,
    })
    .eq("id", id)
    .is("excluido_em", null);

  if (error) throw new Error(error.message);

  await registrarAuditoriaFinanceira(supabase, {
    carteiraId: movimentoOriginal.carteira_id,
    entidade: "movimentacao",
    entidadeId: id,
    acao: "movimentacao_enviada_lixeira",
    antes: movimentoOriginal,
    depois: { excluido_em: true, exclusao_motivo: motivo || null },
  });

  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/cockpit");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/lixeira");
}

export async function enviarMovimentacoesEmMassaParaLixeira(formData: FormData) {
  const supabase = await createClient();
  const ids = formData
    .getAll("ids")
    .map((value) => String(value || "").trim())
    .filter(Boolean);
  const motivo = getText(formData, "motivo");

  if (ids.length === 0) throw new Error("Selecione ao menos uma movimentação.");
  for (const id of ids) {
    await assertMovimentacaoEditavel(supabase, id, "excluir movimentações em massa");
  }

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id || null;

  const { error } = await supabase
    .from("movimentacoes")
    .update({
      excluido_em: new Date().toISOString(),
      excluido_por: userId,
      exclusao_motivo: motivo || null,
    })
    .in("id", ids)
    .is("excluido_em", null);

  if (error) throw new Error(error.message);

  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/cockpit");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/lixeira");
}

export async function restaurarMovimentacaoDaLixeira(formData: FormData) {
  const supabase = await createClient();
  const id = getText(formData, "id");

  if (!id) throw new Error("Movimentação inválida.");
  const movimentoOriginal = await assertMovimentacaoEditavel(supabase, id, "restaurar movimentações");

  const { error } = await supabase
    .from("movimentacoes")
    .update({
      excluido_em: null,
      excluido_por: null,
      exclusao_motivo: null,
    })
    .eq("id", id)
    .not("excluido_em", "is", null);

  if (error) throw new Error(error.message);

  revalidatePath("/app/movimentacoes");
  revalidatePath("/app/cockpit");
  revalidatePath("/app/conciliacao");
  revalidatePath("/app/lixeira");
}

export async function excluirMovimentacaoDefinitivamente(formData: FormData) {
  const supabase = await createClient();
  const id = getText(formData, "id");

  if (!id) throw new Error("Movimentação inválida.");
  await assertMovimentacaoEditavel(supabase, id, "excluir definitivamente movimentações");

  const { error } = await supabase
    .from("movimentacoes")
    .delete()
    .eq("id", id)
    .not("excluido_em", "is", null);

  if (error) throw new Error(error.message);

  revalidatePath("/app/lixeira");
  revalidatePath("/app/cockpit");
}
