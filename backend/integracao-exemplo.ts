
// Exemplo de integração

await supabase.rpc("registrar_evento", {
  p_usuario_id: userId,
  p_tipo_evento: "lancamento_categorizado",
  p_origem: "fin"
})
