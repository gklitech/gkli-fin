import { GXShell } from '@/components/gx/gx-shell'
import { GXCard } from '@/components/gx/gx-card'

const workouts = [
  ['Conciliar 5 movimentações', '5/5', '+15 GX', true],
  ['Revisar orçamento', '1/1', '+10 GX', true],
  ['Categorizar 10 despesas', '7/10', '+10 GX', false],
  ['Registrar 1 receita', '1/1', '+5 GX', true],
] as const

export default function GXBodyPage() {
  return (
    <GXShell
      title="GX Body"
      subtitle="Construa seu melhor shape financeiro."
      active="body"
    >
      <div className="space-y-5">
        <section className="overflow-hidden rounded-[2rem] border border-[#DED5EA] bg-[#FFFDF8] shadow-sm">
          <div className="bg-gradient-to-br from-[#EFE8FB] via-[#FFFDF8] to-[#D9C7F2] p-5">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-[#5B3E91]">Bom dia, João! 💪</p>
                <h2 className="mt-2 max-w-[240px] text-2xl leading-tight text-[#2F3A2F]">
                  Seu corpo financeiro está evoluindo.
                </h2>
              </div>

              <div className="rounded-2xl bg-white/75 px-3 py-2 text-sm text-[#5B3E91]">
                1.250 GX
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="flex h-52 w-36 items-center justify-center rounded-[2rem] bg-white/70 text-7xl shadow-sm">
                🧍‍♂️
              </div>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-2 flex justify-between text-sm">
              <span>Próximo nível: Atleta</span>
              <span>82%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-[#E4D9F3]">
              <div className="h-full w-[82%] rounded-full bg-[#6F4BB1]" />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-3 gap-3">
          <GXCard className="border-[#DED5EA] p-4 text-center">
            <p className="text-2xl">🔥</p>
            <p className="mt-1 text-lg text-[#5B3E91]">18</p>
            <p className="text-xs text-[#6A7365]">streak</p>
          </GXCard>

          <GXCard className="border-[#DED5EA] p-4 text-center">
            <p className="text-2xl">💪</p>
            <p className="mt-1 text-lg text-[#5B3E91]">82</p>
            <p className="text-xs text-[#6A7365]">força</p>
          </GXCard>

          <GXCard className="border-[#DED5EA] p-4 text-center">
            <p className="text-2xl">🛡️</p>
            <p className="mt-1 text-lg text-[#5B3E91]">92%</p>
            <p className="text-xs text-[#6A7365]">disciplina</p>
          </GXCard>
        </div>

        <GXCard title="Corpo Financeiro" className="border-[#DED5EA]">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-[#F5F0FB] p-3">
              <p className="text-[#5B3E91]">Peito</p>
              <p className="text-xs text-[#6A7365]">Receitas fortes</p>
              <p className="mt-2 text-lg">82%</p>
            </div>

            <div className="rounded-2xl bg-[#F5F0FB] p-3">
              <p className="text-[#5B3E91]">Core</p>
              <p className="text-xs text-[#6A7365]">Reserva</p>
              <p className="mt-2 text-lg">85%</p>
            </div>

            <div className="rounded-2xl bg-[#F5F0FB] p-3">
              <p className="text-[#5B3E91]">Braços</p>
              <p className="text-xs text-[#6A7365]">Ganhos</p>
              <p className="mt-2 text-lg">78%</p>
            </div>

            <div className="rounded-2xl bg-[#F5F0FB] p-3">
              <p className="text-[#5B3E91]">Pernas</p>
              <p className="text-xs text-[#6A7365]">Investimentos</p>
              <p className="mt-2 text-lg">76%</p>
            </div>
          </div>
        </GXCard>

        <GXCard title="Treinos do Dia" className="border-[#DED5EA]">
          <div className="space-y-3">
            {workouts.map(([label, progress, gx, done]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-2xl border border-[#DED5EA] bg-white p-3"
              >
                <div>
                  <p className="text-sm text-[#2F3A2F]">{label}</p>
                  <p className="text-xs text-[#8A8175]">{progress}</p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[#6F4BB1]">{gx}</p>
                  <p>{done ? '✅' : '🟠'}</p>
                </div>
              </div>
            ))}
          </div>
        </GXCard>

        <GXCard title="Liga de Consistência" className="border-[#DED5EA]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl text-[#5B3E91]">Ouro I</p>
              <p className="mt-1 text-sm text-[#6A7365]">
                Você compete por disciplina, não por dinheiro.
              </p>
            </div>

            <div className="text-5xl">🏆</div>
          </div>
        </GXCard>
      </div>
    </GXShell>
  )
}
