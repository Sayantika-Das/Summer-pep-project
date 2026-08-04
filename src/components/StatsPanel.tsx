import type { SimulatorState } from '../hooks/useSimulator'

function fmtMs(ms: number): string {
  if (ms < 1000) return `${Math.floor(ms)} ms`
  const s = ms / 1000
  if (s < 60) return `${s.toFixed(2)} s`
  return `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`
}

export default function StatsPanel({ state }: { state: SimulatorState }) {
  const stats: { label: string; value: string; hint: string; accent: string }[] = [
    {
      label: 'Guesses',
      value: state.guesses.toLocaleString('en-US'),
      hint: 'full candidates tested',
      accent: 'text-cyan-300',
    },
    {
      label: 'Backtracks',
      value: state.backtracks.toLocaleString('en-US'),
      hint: 'branches abandoned',
      accent: 'text-amber-300',
    },
    {
      label: 'Pruned',
      value: state.prunes.toLocaleString('en-US'),
      hint: 'wrong-char cuts',
      accent: 'text-emerald-300',
    },
    {
      label: 'Max depth',
      value: String(state.maxDepth),
      hint: 'recursion frames',
      accent: 'text-fuchsia-300',
    },
    {
      label: 'Nodes',
      value: state.nodes.toLocaleString('en-US'),
      hint: 'states visited',
      accent: 'text-indigo-300',
    },
    {
      label: 'Elapsed',
      value: fmtMs(state.elapsedMs),
      hint:
        state.rate > 0
          ? `≈ ${state.rate.toLocaleString('en-US')} guesses/s`
          : 'wall-clock time',
      accent: 'text-slate-200',
    },
  ]

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {stats.map((s) => (
        <div key={s.label} className="glass-card relative flex flex-col gap-1 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            {s.label}
          </span>
          <span className={`font-mono text-2xl font-bold ${s.accent}`}>{s.value}</span>
          <span className="text-[11px] text-slate-500">{s.hint}</span>
        </div>
      ))}
    </section>
  )
}
