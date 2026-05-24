import { createClient } from "@/lib/supabase/server";

export async function getMovimentacoesContext(filters?: { carteira?: string; mes?: string }) {
  const supabase = await createClient();
  const carteira = filters?.carteira || "all";
  const mes = filters?.mes || new Date().toISOString().slice(0, 7);
  const inicio = `${mes}-01`;
  const fim = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 1).toISOString().slice(0, 10);

  const [carteirasRes, categoriasRes, centrosRes] = await Promise.all([
    supabase.from("carteiras").select("id,nome,tipo,cor_principal,ativo").order("criado_em", { ascending: false }),
    supabase.from("categorias").select("id,nome,tipo,carteira_id,centro_id").order("nome"),
    supabase.from("centros_custo").select("id,nome,carteira_id").order("nome"),
  ]);

  for (const res of [carteirasRes, categoriasRes, centrosRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  let query = supabase
    .from("movimentacoes")
    .select("*, carteiras(nome), contas_financeiras(nome,banco), categorias(nome,tipo), centros_custo(nome)")
    .gte("data", inicio)
    .lt("data", fim)
    .is("excluido_em", null)
    .order("data", { ascending: false });

  if (carteira !== "all") query = query.eq("carteira_id", carteira);

  const movimentacoesRes = await query;
  if (movimentacoesRes.error) throw new Error(movimentacoesRes.error.message);

  return {
    mes,
    carteira,
    carteiras: carteirasRes.data || [],
    categorias: categoriasRes.data || [],
    centros: centrosRes.data || [],
    movimentacoes: movimentacoesRes.data || [],
  };
}
