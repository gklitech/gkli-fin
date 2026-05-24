import { createClient } from "@/lib/supabase/server";

export type CarteiraRow = {
  id: string;
  nome: string;
  tipo: string;
  cor_principal: string;
  ativo: boolean;
  criado_em: string;
};

export async function listCarteiras() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("carteiras")
    .select("id,nome,tipo,cor_principal,ativo,criado_em")
    .order("ativo", { ascending: false })
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []) as CarteiraRow[];
}

export async function listContasFinanceiras() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contas_financeiras")
    .select("id,carteira_id,nome,banco,tipo,saldo_inicial,ativo,criado_em,carteiras(nome,cor_principal)")
    .order("ativo", { ascending: false })
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function listCategorias() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categorias")
    .select("id,carteira_id,nome,tipo,centro_id,carteiras(nome,cor_principal),centros_custo(nome)")
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function listCentrosCusto() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("centros_custo")
    .select("id,carteira_id,nome,carteiras(nome,cor_principal)")
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}
