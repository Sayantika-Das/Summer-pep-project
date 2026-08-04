import type { SimulatorState } from '../hooks/useSimulator'
import { formatCount, spaceSize } from '../engine/bruteForce'

function actionTone(action: string): string {
  if (action.startsWith('PASSWORD')) return 'text-emerald-300'
  if (action.includes('exhausted')) return 'text-rose-300'
  if (action.includes('backtrack')) return 'text-amber-300'
  return 'text-slate-300'
}

export default function GuessDisplay({
  target,
  alphabet,
  state,
}: {
  target: string
  alphabet: string
  state: SimulatorState
}) {
  const { stack, found, status } = state
  const cells = Array.from({ length: target.length }, (_, i) => {
    const frame = stack[i]
    return {
      char: frame?.char ?? '',
      placed: !!frame,
      matched: !!frame && frame.matched,
    }
  })

  const running = status === 'running'
  const space = spaceSize(alphabet, target.length)
  const pct = space > 0 ? Math.min(100, (state.nodes / space) * 100) : 0

  return (
    <section className="glass-card relative flex flex-col gap-6 p-6 sm:p-8">
      {/* Status banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className={`font-mono text-sm font-medium ${actionTone(state.action)} ${running ? 'animate-pulse' : ''}`}
        >
          {state.action}
        </p>
        <div
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            status === 'done'
              ? found
                ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                : 'border-rose-400/40 bg-rose-400/10 text-rose-300'
              : status === 'running'
                ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
                : status === 'paused'
                  ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
                  : 'border-white/15 bg-white/5 text-slate-400'
          }`}
        >
          {status === 'done'
            ? found
              ? 'COMPROMISED'
              : 'NO MATCH'
            : status.toUpperCase()}
        </div>
      </div>

      {/* Guess cells */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {cells.map((cell, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                {target[i]}
              </span>
              <div
                className={`grid h-20 w-14 place-items-center rounded-2xl border-2 font-mono text-3xl font-bold transition-all duration-150 sm:h-24 sm:w-16 sm:text-4xl ${
                  cell.placed
                    ? cell.matched
                      ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-200 shadow-[0_0_30px_-6px_rgba(52,211,153,0.6)]'
                      : 'border-rose-400/70 bg-rose-400/15 text-rose-200 shadow-[0_0_30px_-6px_rgba(251,113,133,0.6)]'
                    : 'border-dashed border-white/15 bg-black/30 text-slate-600'
                }`}
              >
                {cell.char || '·'}
              </div>
            </div>
          ))}
          {target.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/15 bg-black/30 px-6 py-10 font-mono text-sm text-slate-600">
              set a target password to begin
            </div>
          )}
        </div>

        {found && (
          <div className="mt-2 animate-fade-in-up rounded-full border border-emerald-400/40 bg-emerald-400/10 px-6 py-2 text-sm font-bold text-emerald-300">
            ✓ CRACKED — “{target}” fell to recursion + backtracking
          </div>
        )}
      </div>

      {/* Live path echo */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/5 bg-black/30 px-4 py-3">
        <span className="mr-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          path
        </span>
        {state.path
          .padEnd(target.length, '·')
          .split('')
          .map((c, i) => (
            <span
              key={i}
              className={`grid h-8 w-8 place-items-center rounded-lg font-mono text-sm ${
                c !== '·'
                  ? target[i] === c
                    ? 'bg-emerald-400/15 text-emerald-300'
                    : 'bg-rose-400/15 text-rose-300'
                  : 'bg-white/5 text-slate-700'
              }`}
            >
              {c}
            </span>
          ))}
      </div>

      {/* Search-space progress */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="font-semibold uppercase tracking-widest text-slate-500">
            Search space touched
          </span>
          <span className="font-mono">
            {formatCount(state.nodes)} / {formatCount(space)} ({pct.toFixed(pct < 1 ? 2 : 1)}%)
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full border border-white/10 bg-black/40">
          <div
            className={`h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 transition-[width] duration-150 ${
              found ? 'from-emerald-400 via-emerald-400 to-emerald-400' : ''
            }`}
            style={{ width: `${Math.max(pct, 0.4)}%` }}
          />
        </div>
        {state.found && (
          <p className="text-[11px] text-emerald-300/80">
            found while exploring just {pct.toFixed(pct < 1 ? 2 : 1)}% of the space
          </p>
        )}
      </div>
    </section>
  )
}
