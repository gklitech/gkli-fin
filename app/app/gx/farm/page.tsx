import { GXShell } from '@/components/gx/gx-shell'
import { GXCard } from '@/components/gx/gx-card'

const missions = [
  ['Conciliar 5 movimentações', '5/5', '+15 GX', true],
  ['Revisar orçamento', '1/1', '+10 GX', true],
  ['Categorizar 10 despesas', '7/10', '+10 GX', false],
  ['Pagar 1 conta em dia', '1/1', '+10 GX', true],
] as const

export default function GXFarmPage() {
  return (
    <GXShell
      title="GX Farm"
      subtitle="Cultive sua liberdade financeira."
      active="farm"
    >
      <div className="space-y-5">
        <section className="overflow-hidden rounded-[2rem] border border-[#E8DED0] bg-[#FFFDF8] shadow-sm">
          <div className="h-56 bg-gradient-to-br from-[#DDE6C8] via-[#F6F1E8] to-[#C78B63]/40 p-5">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-[#556B4F]">Bom dia, João! 🌱</p>
                <h2 className="mt-2 max-w-[240px] text-2xl leading-tight text-[#2F3A2F]">
                  Sua fazenda está crescendo bem.
                </h2>
              </div>

              <div className="rounded-2xl bg-white/70 px-3 py-2 text-sm text-[#556B4F]">
                1.250 GX
              </div>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-2xl bg-white/75 p-3">🌾<br />Plantio</div>
              <div className="rounded-2xl bg-white/75 p-3">🏡<br />Fazenda</div>
              <div className="rounded-2xl bg-white/75 p-3">🌽<br />Colheita</div>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-2 flex justify-between text-sm">
              <span>Próximo nível: Cultivador</span>
              <span>78%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-[#E8DED0]">
              <div className="h-full w-[78%] rounded-full bg-[#738A5E]" />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-3 gap-3">
          <GXCard className="p-4 text-center">
            <p className="text-2xl">🔥</p>
            <p className="mt-1 text-lg text-[#556B4F]">18</p>
            <p className="text-xs text-[#6A7365]">dias</p>
          </GXCard>

          <GXCard className="p-4 text-center">
            <p className="text-2xl">🌿</p>
            <p className="mt-1 text-lg text-[#556B4F]">92%</p>
            <p className="text-xs text-[#6A7365]">solo</p>
          </GXCard>

          <GXCard className="p-4 text-center">
            <p className="text-2xl">🏦</p>
            <p className="mt-1 text-lg text-[#556B4F]">12.750</p>
            <p className="text-xs text-[#6A7365]">reserva</p>
          </GXCard>
        </div>

        <GXCard title="Colheita do Mês">
          <div className="text-center">
            <div className="text-5xl">🧺</div>
            <p className="mt-3 text-2xl text-[#556B4F]">+R$ 3.250,00</p>
            <p className="mt-2 text-sm text-[#6A7365]">
              Excelente trabalho. Seu mês fechou positivo.
            </p>
          </div>
        </GXCard>

        <GXCard title="Missões do Dia">
          <div className="space-y-3">
            {missions.map(([label, progress, gx, done]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-2xl border border-[#E8DED0] bg-white p-3"
              >
                <div>
                  <p className="text-sm text-[#2F3A2F]">{label}</p>
                  <p className="text-xs text-[#8A8175]">{progress}</p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[#738A5E]">{gx}</p>
                  <p>{done ? '✅' : '🟠'}</p>
                </div>
              </div>
            ))}
          </div>
        </GXCard>

        <GXCard title="Reservas">
          <div className="flex items-center gap-4">
            <div className="text-6xl">🏦</div>
            <div className="flex-1">
              <p className="text-2xl text-[#556B4F]">64%</p>
              <p className="text-sm text-[#6A7365]">
                Silo financeiro abastecido.
              </p>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#E8DED0]">
                <div className="h-full w-[64%] rounded-full bg-[#738A5E]" />
              </div>
            </div>
          </div>
        </GXCard>
      </div>
    </GXShell>
  )
}
