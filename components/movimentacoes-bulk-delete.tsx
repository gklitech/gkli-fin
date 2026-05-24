"use client";

import { useEffect, useMemo, useState } from "react";

export function MovimentacoesBulkDelete({ formId, total }: { formId: string; total: number }) {
  const [selected, setSelected] = useState(0);
  const [allChecked, setAllChecked] = useState(false);

  const checkboxSelector = useMemo(() => `input[data-bulk-movimentacao="${formId}"]`, [formId]);

  function syncState() {
    const boxes = Array.from(document.querySelectorAll<HTMLInputElement>(checkboxSelector));
    const checked = boxes.filter((box) => box.checked).length;
    setSelected(checked);
    setAllChecked(boxes.length > 0 && checked === boxes.length);
  }

  function toggleAll() {
    const boxes = Array.from(document.querySelectorAll<HTMLInputElement>(checkboxSelector));
    const next = !allChecked;
    boxes.forEach((box) => {
      box.checked = next;
    });
    setSelected(next ? boxes.length : 0);
    setAllChecked(next);
  }

  useEffect(() => {
    const boxes = Array.from(document.querySelectorAll<HTMLInputElement>(checkboxSelector));
    boxes.forEach((box) => box.addEventListener("change", syncState));
    syncState();
    return () => boxes.forEach((box) => box.removeEventListener("change", syncState));
  }, [checkboxSelector]);

  return (
    <div className="card soft stack" style={{ padding: 12, boxShadow: "none" }}>
      <div className="row" style={{ justifyContent: "space-between", gap: 12 }}>
        <label className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
          <input type="checkbox" checked={allChecked} onChange={toggleAll} disabled={total === 0} />
          <span className="muted">Selecionar todos deste filtro</span>
        </label>
        <span className="chip active">{selected} selecionado{selected === 1 ? "" : "s"}</span>
      </div>

      <div className="quick-grid">
        <input
          className="input"
          name="motivo"
          form={formId}
          placeholder="Motivo da exclusão em massa (opcional)"
          disabled={selected === 0}
        />
        <button
          className="button secondary"
          type="submit"
          form={formId}
          disabled={selected === 0}
          style={{ borderColor: "#fecaca", color: selected === 0 ? "#94a3b8" : "#b91c1c", background: "#fff" }}
        >
          Enviar selecionados para lixeira
        </button>
      </div>
    </div>
  );
}
