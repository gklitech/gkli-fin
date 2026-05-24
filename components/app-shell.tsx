"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

const CLASSIC_BLUE = "#0F4C81";

type CarteiraOption = { id: string; nome: string; tipo?: string; cor_principal?: string; cor?: string; ativo?: boolean };

const nav = [
  { href: "/app/cockpit", label: "Cockpit", icon: "⌂" },
  { href: "/app/pagar", label: "Pagar", icon: "▣" },
  { href: "/app/novo", label: "+", icon: "+", plus: true },
  { href: "/app/fechamento", label: "Fechar", icon: "✓" },
  { href: "/app/gestao", label: "Gestão", icon: "▥" },
];

const desktop = [
  ["/app/cockpit", "Cockpit"],
  ["/app/gx", "GX Evolution"],
  ["/app/fechamento", "Fechamento"],
  ["/app/pagar", "Pagar"],
  ["/app/movimentacoes", "Movimentações"],
  ["/app/conciliacao", "Conciliação"],
  ["/app/importacoes", "Importações"],
  ["/app/orcamento", "Orçamento"],
  ["/app/regras", "Regras"],
  ["/app/recorrencias", "Recorrências"],
  ["/app/comprovantes", "Comprovantes"],
  ["/app/gestao", "Gestão"],
  ["/app/lixeira", "Lixeira"],
  ["/app/gestao/carteiras", "Carteiras"],
  ["/app/gestao/contas", "Contas"],
  ["/app/gestao/categorias", "Categorias"],
  ["/app/gestao/centros-custo", "Centros"],
  ["/app/folha", "Folha"],
  ["/app/fundos", "Fundos"],
] as const;

function readCarteiraFromLocation() {
  if (typeof window === "undefined") return "all";
  const params = new URLSearchParams(window.location.search);
  return params.get("carteira") || "all";
}

export function AppShell({ children, carteiras = [] }: { children: ReactNode; carteiras?: CarteiraOption[] }) {
  const pathname = usePathname();

  // Importante: o valor inicial precisa ser igual no SSR e no primeiro render do client.
  // Depois da hidratação, lemos a URL no browser para evitar hydration mismatch.
  const [selected, setSelected] = useState("all");

  useEffect(() => {
    setSelected(readCarteiraFromLocation());
  }, [pathname]);

  const options = useMemo(
    () => [{ id: "all", nome: "Todas as carteiras", cor_principal: CLASSIC_BLUE }, ...carteiras.filter((c) => c.ativo !== false)],
    [carteiras]
  );

  const carteira = options.find((c) => c.id === selected) || options[0];
  const color = carteira.id === "all" ? CLASSIC_BLUE : carteira.cor_principal || carteira.cor || CLASSIC_BLUE;
  const gxHref = selected !== "all" ? `/app/gx?carteira=${selected}` : "/app/gx";
  const isGXActive = pathname === "/app/gx" || pathname.startsWith("/app/gx/");

  function changeCarteira(value: string) {
    setSelected(value);

    const next = new URLSearchParams(window.location.search);
    if (value === "all") next.delete("carteira");
    else next.set("carteira", value);

    const query = next.toString();
    window.location.href = query ? `${pathname}?${query}` : pathname;
  }

  return (
    <div className="app-shell" style={{ ["--theme" as string]: color }}>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="stack">
            <div className="brand-row">
              <Link className="brand" href="/app/cockpit">
                <span className="brand-mark">F</span>
                <span>GKLI FIN</span>
              </Link>
              <span className="badge">Controller V3</span>
            </div>

            <div className="desktop-links">
              {desktop.map(([href, label]) => {
                const targetHref = href === "/app/gx" && selected !== "all" ? `/app/gx?carteira=${selected}` : href;
                return (
                  <Link key={href} className={pathname === href || pathname.startsWith(`${href}/`) ? "active" : ""} href={targetHref}>
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="selector-row">
            <select className="select" value={carteira.id} onChange={(event) => changeCarteira(event.target.value)}>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="main">{children}</main>

      {!isGXActive && (
        <Link href={gxHref} className="gx-floating-button" aria-label="Abrir GX Evolution">
          <span className="gx-floating-button-icon">🏆</span>
          <span className="gx-floating-button-text">GX</span>
        </Link>
      )}

      <nav className="nav" aria-label="Navegação principal mobile">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={pathname === n.href || pathname.startsWith(`${n.href}/`) ? "active" : ""}>
            {n.plus ? <span className="plus">+</span> : <span>{n.icon}</span>}
            <span>{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHead({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="eyebrow">{eyebrow}</div>
      <div className="row page-head-row">
        <div className="stack">
          <h1>{title}</h1>
          <p className="muted">{description}</p>
        </div>
        {children ? <div className="page-head-actions">{children}</div> : null}
      </div>
    </div>
  );
}
