import Link from "next/link";
import { PageHead } from "@/components/app-shell";

export default async function NovoPage({ searchParams }: { searchParams: Promise<{ carteira?: string }> }) {
  const { carteira = "all" } = await searchParams;
  const qs = carteira === "all" ? "" : `?carteira=${carteira}`;
  return (
    <>
      <PageHead
        eyebrow="Ação rápida"
        title="Novo lançamento"
        description="Entrada card-first para alimentar o sistema: extrato, comprovante, previsão, conta a pagar ou regra automática."
      />
      <div className="grid-2">
        <Link className="card accent stack" href={`/app/comprovantes${qs}`}>
          <span className="badge">Captura rápida</span>
          <span className="card-title">Enviar comprovante</span>
          <p className="muted">Print, foto ou PDF para criar lançamento pendente e anexar evidência.</p>
        </Link>
        <Link className="card accent stack" href={`/app/importacoes${qs}`}>
          <span className="badge">Realizado</span>
          <span className="card-title">Importar extrato</span>
          <p className="muted">Cria movimentações reais a partir de OFX/CSV e prepara conciliação.</p>
        </Link>
        <Link className="card accent stack" href={`/app/pagar${qs}`}>
          <span className="badge">Operação</span>
          <span className="card-title">Nova conta a pagar</span>
          <p className="muted">Para obrigações futuras, recorrências e contas que ainda não apareceram no extrato.</p>
        </Link>
        <Link className="card accent stack" href={`/app/orcamento${qs}`}>
          <span className="badge">Planejamento</span>
          <span className="card-title">Item de orçamento</span>
          <p className="muted">Previsto mensal por categoria, centro e carteira.</p>
        </Link>
        <Link className="card accent stack" href={`/app/regras${qs}`}>
          <span className="badge">Automação</span>
          <span className="card-title">Regra de categorização</span>
          <p className="muted">Termos recorrentes do extrato viram categoria e centro automaticamente.</p>
        </Link>
      </div>
      <div style={{ height: 14 }} />
      <div className="card soft stack">
        <div className="card-title">Estratégia de entrada de dados</div>
        <p className="muted">Extrato alimenta o realizado. Comprovantes antecipam lançamentos. Contas a pagar, orçamento, folha, fundos e recorrências podem nascer manualmente ou por geração automática.</p>
      </div>
    </>
  );
}
