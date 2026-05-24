import { currency } from "@/features/dashboard/queries";
import { monthKey, qs, statusLabel, statusTone, type StatusMes } from "@/features/dashboard/queries";
import Link from "next/link";

export function StatCard({ label, value, detail, tone }: { label: string; value: string; detail?: string; tone?: "danger" | "warning" | "success" }) {
  return (
    <div className="card accent stat">
      <span className="stat-label">{label}</span>
      <span className="big">{value}</span>
      {detail ? <span className={tone ? `badge ${tone}` : "muted"}>{detail}</span> : null}
    </div>
  );
}

export function MonthStatusBadge({ status }: { status: StatusMes }) {
  const tone = statusTone(status);
  return <span className={tone ? `badge ${tone}` : "badge"}>{statusLabel(status)}</span>;
}

export function MonthSwitcher({ carteira, active, meses = [] }: { carteira: string; active: string; meses?: Array<{ id?: string; ano: number; mes: number }> }) {
  return (
    <div className="chips">
      {meses.map((m) => {
        const key = monthKey(m.ano, m.mes);
        return (
          <Link key={m.id || key} className={active === key ? "chip active" : "chip"} href={qs(carteira, key)}>
            {new Date(Date.UTC(m.ano, m.mes - 1, 1)).toLocaleDateString("pt-BR", { month: "short", year: "2-digit", timeZone: "UTC" })}
          </Link>
        );
      })}
    </div>
  );
}

export function LockNotice({ locked }: { locked: boolean }) {
  if (!locked) return null;
  return <div className="alert warning">Mês fechado: alterações diretas bloqueadas. Use ajuste controlado ou reabertura administrativa.</div>;
}

export function PayableCard({ item }: { item: { descricao: string; fornecedor?: string; valor: number; vencimento: string; categoria?: string; centro?: string; status: string } }) {
  const statusClass = item.status === "atrasado" ? "danger" : ["pago", "conciliado"].includes(item.status) ? "success" : item.status === "parcial" ? "warning" : "";
  return (
    <article className="item">
      <div className="item-main">
        <div>
          <div className="card-title">{item.descricao}</div>
          <div className="muted">{item.fornecedor || "Sem fornecedor"}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="value">{currency(item.valor)}</div>
          <div className="muted">{new Date(`${item.vencimento}T00:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</div>
        </div>
      </div>
      <div className="row">
        <span className="muted">{item.categoria || "Sem categoria"} • {item.centro || "Sem centro"}</span>
        <span className={statusClass ? `badge ${statusClass}` : "badge"}>{item.status}</span>
      </div>
    </article>
  );
}

export function TransactionCard({ item }: { item: { descricao: string; data: string; valor: number; tipo: string; categoria?: string; centro?: string; conciliacao: string } }) {
  const isIn = item.valor > 0 || item.tipo === "entrada";
  return (
    <article className="item">
      <div className="item-main">
        <div>
          <div className="card-title">{item.descricao}</div>
          <div className="muted">{new Date(`${item.data}T00:00:00`).toLocaleDateString("pt-BR")}</div>
        </div>
        <div className={isIn ? "badge success" : "badge danger"}>{currency(item.valor)}</div>
      </div>
      <div className="row">
        <span className="muted">{item.categoria || "Sem categoria"} • {item.centro || "Sem centro"}</span>
        <span className="badge">{item.conciliacao.replaceAll("_", " ")}</span>
      </div>
    </article>
  );
}

export function ProgressCard({ title, current, target, detail }: { title: string; current: number; target: number; detail: string }) {
  const pct = target ? Math.min(100, Math.round((current / target) * 100)) : 0;
  return (
    <div className="card accent stack">
      <div className="row"><span className="card-title">{title}</span><span className="badge">{pct}%</span></div>
      <div className="progress"><span style={{ width: `${pct}%` }} /></div>
      <div className="row muted"><span>{currency(current)}</span><span>{currency(target)}</span></div>
      <div className="muted">{detail}</div>
    </div>
  );
}

export function CaptureCard({ title, detail, action }: { title: string; detail: string; action: string }) {
  return (
    <div className="card accent stack">
      <div className="upload-zone">
        <div className="upload-icon">↥</div>
        <div className="card-title">{title}</div>
        <p className="muted">{detail}</p>
        <button className="button" type="button">{action}</button>
      </div>
    </div>
  );
}
