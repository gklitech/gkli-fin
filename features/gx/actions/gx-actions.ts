"use server";

import { createClient } from "@/lib/supabase/server";
import { registrarGxEvento } from "../services/gx-events";
import type { RegistrarGxEventoInput } from "../types/gx";

export async function registrarGxEventoAction(input: RegistrarGxEventoInput) {
  const supabase = await createClient();
  return registrarGxEvento(supabase, input);
}
