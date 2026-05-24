import { createClient } from "@/lib/supabase/server";
export function currency(value: number | string | null | undefined) { return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
export async function getFundosContext(carteiraId = "all") {
  const supabase = await createClient();
  const carteirasRes = await supabase.from("carteiras").select("id,nome,ativo,cor_principal").eq("ativo", true).order("nome");
  if (carteirasRes.error) throw new Error(carteirasRes.error.message);
  let query = supabase.from("fundos").select("*, carteiras(nome,cor_principal)").order("nome");
  if (carteiraId && carteiraId !== "all") query = query.eq("carteira_id", carteiraId);
  const fundosRes = await query;
  if (fundosRes.error) throw new Error(fundosRes.error.message);
  const fundos = fundosRes.data || [];
  const saldo = fundos.reduce((a: number, f: any) => a + Number(f.saldo_atual || 0), 0);
  const meta = fundos.reduce((a: number, f: any) => a + Number(f.meta || 0), 0);
  const aporte = fundos.reduce((a: number, f: any) => a + Number(f.aporte_mensal || 0), 0);
  return { carteiras: carteirasRes.data || [], fundos, resumo: { saldo, meta, aporte, total: fundos.length } };
}
