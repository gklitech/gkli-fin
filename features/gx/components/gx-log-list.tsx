import { GX_EVENT_LABELS } from '../constants'
import type { GXLog } from '../types'

type Props = {
  logs: GXLog[]
}

export function GXLogList({ logs }: Props) {
  if (!logs.length) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-sm font-medium text-slate-800">Ainda sem eventos GX</p>
        <p className="mt-1 text-sm text-slate-500">
          Quando o usuário organizar, conciliar ou fechar períodos, a evolução aparece aqui.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Histórico
        </p>
        <h2 className="mt-2 text-lg font-medium text-slate-900">
          Últimos eventos GX
        </h2>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {logs.map((log) => {
          const label = GX_EVENT_LABELS[log.tipo as keyof typeof GX_EVENT_LABELS] ?? log.tipo

          return (
            <div key={log.id} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{label}</p>
                <p className="text-xs text-slate-500">
                  {new Intl.DateTimeFormat('pt-BR', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  }).format(new Date(log.created_at))}
                </p>
              </div>

              <div className="rounded-full bg-[#F6F1E8] px-3 py-1 text-sm font-medium text-[#556B4F]">
                +{log.pontos} GX
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
