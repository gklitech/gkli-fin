"use client";

import { useEffect, useMemo, useState } from "react";

type Categoria = { id: string; nome: string; tipo?: string | null; carteira_id?: string | null; centro_id?: string | null };
type Centro = { id: string; nome: string; carteira_id?: string | null };

type Props = { categorias: Categoria[]; centros: Centro[]; defaultCategoriaId?: string | null; defaultCentroId?: string | null };

export function CategorizacaoFields({ categorias, centros, defaultCategoriaId = "", defaultCentroId = "" }: Props) {
  const [categoriaId, setCategoriaId] = useState(defaultCategoriaId || "");
  const [centroId, setCentroId] = useState(defaultCentroId || "");
  const centroSugerido = useMemo(() => categorias.find((categoria) => categoria.id === categoriaId)?.centro_id || "", [categorias, categoriaId]);

  useEffect(() => {
    if (centroSugerido && !defaultCentroId) setCentroId(centroSugerido);
  }, [centroSugerido, defaultCentroId]);

  function trocarCategoria(value: string) {
    setCategoriaId(value);
    const centroPadrao = categorias.find((categoria) => categoria.id === value)?.centro_id;
    if (centroPadrao) setCentroId(centroPadrao);
  }

  return (
    <div className="form-grid">
      <label className="stack">
        <span className="section-label">Categoria</span>
        <select className="select" name="categoria_id" value={categoriaId} onChange={(event) => trocarCategoria(event.target.value)}>
          <option value="">Manter sem categoria</option>
          {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>)}
        </select>
      </label>
      <label className="stack">
        <span className="section-label">Centro de custo</span>
        <select className="select" name="centro_id" value={centroId} onChange={(event) => setCentroId(event.target.value)}>
          <option value="">Manter sem centro</option>
          {centros.map((centro) => <option key={centro.id} value={centro.id}>{centro.nome}</option>)}
        </select>
        {centroSugerido ? <span className="input-note">Centro sugerido pela categoria. Você pode trocar antes de salvar.</span> : null}
      </label>
    </div>
  );
}
