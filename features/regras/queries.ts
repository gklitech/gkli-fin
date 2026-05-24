import { createClient } from "@/lib/supabase/server";

export async function getRegrasContext(carteiraId = "all") {
  const supabase = await createClient();
  const [carteirasRes, categoriasRes, centrosRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,ativo,cor_principal").eq("ativo", true).order("nome"),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
  ]);

  for (const res of [carteirasRes, categoriasRes, centrosRes]) if (res.error) throw new Error(res.error.message);

  let regrasCat = supabase
    .from("regras_categorizacao")
    .select("id,carteira_id,termo,categoria_id,centro_id,ativo,carteiras(nome),categorias(nome),centros_custo(nome)")
    .order("termo");
  let regrasClass = supabase
    .from("regras_classificacao")
    .select("id,carteira_id,termo,categoria_id,centro_custo_id,confianca,ativo,carteiras(nome),categorias_financeiras(nome),centros_custo(nome)")
    .order("termo");

  if (carteiraId && carteiraId !== "all") {
    regrasCat = regrasCat.or(`carteira_id.eq.${carteiraId},carteira_id.is.null`);
    regrasClass = regrasClass.or(`carteira_id.eq.${carteiraId},carteira_id.is.null`);
  }

  const [catRes, classRes] = await Promise.all([regrasCat, regrasClass]);
  if (catRes.error) throw new Error(catRes.error.message);
  if (classRes.error) throw new Error(classRes.error.message);

  const regras = [
    ...(catRes.data || []).map((r: any) => ({ ...r, origem: "categorizacao", categoria_nome: r.categorias?.nome, centro_nome: r.centros_custo?.nome, confianca: r.confianca || 100 })),
    ...(classRes.data || []).map((r: any) => ({ ...r, origem: "classificacao", categoria_nome: r.categorias_financeiras?.nome, centro_nome: r.centros_custo?.nome, centro_id: r.centro_custo_id })),
  ];

  return { carteiras: carteirasRes.data || [], categorias: categoriasRes.data || [], centros: centrosRes.data || [], regras };
}
