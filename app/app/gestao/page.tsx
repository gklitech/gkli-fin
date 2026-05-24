import Link from "next/link";
import { PageHead } from "@/components/app-shell";
import { listCarteiras, listCategorias, listCentrosCusto, listContasFinanceiras } from "@/features/cadastros/queries";

export default async function GestaoPage() {
  const [carteiras, contas, categorias, centros] = await Promise.all([
    listCarteiras(),
    listContasFinanceiras(),
    listCategorias(),
    listCentrosCusto(),
  ]);

  const cards = [
    { href: "/app/gestao/carteiras", label: "Carteiras", total: carteiras.length, detail: "contextos financeiros e cor do app" },
    { href: "/app/gestao/contas", label: "Contas financeiras", total: contas.length, detail: "bancos, caixas e contas de origem" },
    { href: "/app/gestao/categorias", label: "Categorias", total: categorias.length, detail: "classificação para previsto x realizado" },
    { href: "/app/gestao/centros-custo", label: "Centros de custo", total: centros.length, detail: "áreas, projetos e unidades de análise" },
  ];

  return (
    <>
      <PageHead
        eyebrow="Gestão administrativa"
        title="Cadastros do FIN"
        description="Configure a base mínima antes de importar extratos, lançar contas e fechar competências."
      />

      <section className="grid-4">
        {cards.map((card) => (
          <Link href={card.href} className="card accent stack" key={card.href}>
            <span className="stat-label">{card.label}</span>
            <span className="big">{card.total}</span>
            <span className="muted">{card.detail}</span>
          </Link>
        ))}
      </section>

      <div style={{ height: 14 }} />

      <section className="card soft stack">
        <div className="card-title">Ordem sugerida</div>
        <div className="grid-4">
          <div className="item"><span className="badge">1</span><span>Carteira</span><span className="muted">Ex.: GKLI Operacional</span></div>
          <div className="item"><span className="badge">2</span><span>Conta financeira</span><span className="muted">Ex.: Inter, Itaú, caixa</span></div>
          <div className="item"><span className="badge">3</span><span>Categorias</span><span className="muted">Receitas e despesas</span></div>
          <div className="item"><span className="badge">4</span><span>Centros</span><span className="muted">Áreas/projetos</span></div>
        </div>
      </section>
    </>
  );
}
