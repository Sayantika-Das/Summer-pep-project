import type { EngineMode } from '../engine/bruteForce'
import { CHAR_SETS, formatCount, spaceSize } from '../engine/bruteForce'
import type { RunStatus } from '../hooks/useSimulator'
import { SPEEDS } from '../hooks/useSimulator'

export interface ControlPanelProps {
  target: string
  onTargetChange: (v: string) => void
  alphabet: string
  onToggleSet: (id: string) => void
  enabledSets: Record<string, boolean>
  mode: EngineMode
  onModeChange: (m: EngineMode) => void
  speedIndex: number
  onSpeedChange: (i: number) => void
  status: RunStatus
  found: boolean
  onStart: () => void
  onTogglePause: () => void
  onStep: () => void
  onReset: () => void
}

const SAMPLES = ['cat', '1234', 'abc', 'p@ss', '4ever', 'x', 'zip']

export default function ControlPanel({
  target,
  onTargetChange,
  alphabet,
  onToggleSet,
  enabledSets,
  mode,
  onModeChange,
  speedIndex,
  onSpeedChange,
  status,
  found,
  onStart,
  onTogglePause,
  onStep,
  onReset,
}: ControlPanelProps) {
  const space = spaceSize(alphabet, target.length)
  const hasInvalidChars =
    target.length > 0 && [...target].some((c) => !alphabet.includes(c))
  const bigSpace = space > 2_000_000
  const running = status === 'running'
  const paused = status === 'paused'

  return (
    <aside className="glass-card relative flex flex-col gap-6 p-6">
      {/* Target */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Target password
          </label>
          <span className="font-mono text-xs text-slate-500">{target.length} chars</span>
        </div>
        <input
          value={target}
          maxLength={6}
          onChange={(e) => onTargetChange(e.target.value)}
          placeholder="set a secret…"
          spellCheck={false}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-mono text-lg tracking-[0.3em] text-cyan-200 outline-none transition placeholder:tracking-normal placeholder:text-slate-600 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
        />
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s) => (
            <button
              key={s}
              onClick={() => onTargetChange(s)}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Character set */}
      <section className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Character set
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CHAR_SETS.map((set) => {
            const active = !!enabledSets[set.id]
            return (
              <button
                key={set.id}
                onClick={() => onToggleSet(set.id)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200 shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'
                }`}
              >
                {set.label}
              </button>
            )
          })}
        </div>
        <div className="rounded-lg border border-white/5 bg-black/30 px-3 py-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>alphabet ({alphabet.length})</span>
            <span className="font-mono">
              space {alphabet.length} ^ {target.length} = {formatCount(space)}
            </span>
          </div>
          <p className="mt-1 break-all font-mono text-xs text-slate-400">
            {alphabet || '· · ·'}
          </p>
        </div>
        {hasInvalidChars && (
          <p className="text-xs font-medium text-rose-400">
            ⚠ target contains characters not in the alphabet — it can never match
          </p>
        )}
        {bigSpace && (
          <p className="text-xs font-medium text-amber-400">
            ⚠ huge search space — use <em>Instant</em> or shorten the target
          </p>
        )}
      </section>

      {/* Mode */}
      <section className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Algorithm
        </label>
        <div className="grid gap-2">
          <button
            onClick={() => onModeChange('classic')}
            className={`rounded-xl border p-3 text-left transition ${
              mode === 'classic'
                ? 'border-amber-400/50 bg-amber-400/10'
                : 'border-white/10 bg-white/5 hover:border-white/20'
            }`}
          >
            <p className={`text-sm font-semibold ${mode === 'classic' ? 'text-amber-300' : 'text-slate-200'}`}>
              Classic brute force
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              Generate every combination, test each one at the leaf. Explores the full space.
            </p>
          </button>
          <button
            onClick={() => onModeChange('pruned')}
            className={`rounded-xl border p-3 text-left transition ${
              mode === 'pruned'
                ? 'border-emerald-400/50 bg-emerald-400/10'
                : 'border-white/10 bg-white/5 hover:border-white/20'
            }`}
          >
            <p className={`text-sm font-semibold ${mode === 'pruned' ? 'text-emerald-300' : 'text-slate-200'}`}>
              Backtracking (pruned)
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              Cut any branch the instant a character is wrong — recursion only descends on matches.
            </p>
          </button>
        </div>
      </section>

      {/* Speed */}
      <section className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Speed
        </label>
        <div className="grid grid-cols-5 gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
          {SPEEDS.map((s, i) => (
            <button
              key={s.label}
              onClick={() => onSpeedChange(i)}
              className={`rounded-lg px-1 py-2 text-xs font-semibold transition ${
                speedIndex === i
                  ? 'bg-gradient-to-br from-cyan-400/30 to-indigo-500/30 text-cyan-200 shadow-inner'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Controls */}
      <section className="grid grid-cols-2 gap-2">
        {paused ? (
          <button
            onClick={onTogglePause}
            className="btn-primary col-span-2 rounded-xl px-4 py-3 text-sm font-bold text-white"
          >
            Resume
          </button>
        ) : running ? (
          <button
            onClick={onTogglePause}
            className="btn-primary col-span-2 rounded-xl px-4 py-3 text-sm font-bold text-white"
          >
            Pause
          </button>
        ) : (
          <button
            onClick={onStart}
            disabled={!target || !alphabet}
            className="btn-primary col-span-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status === 'done' ? (found ? 'Run again' : 'Try again') : 'Start attack'}
          </button>
        )}
        <button
          onClick={onStep}
          disabled={status === 'done' || running}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Step ⏭
        </button>
        <button
          onClick={onReset}
          disabled={status === 'idle'}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-rose-400/40 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>
      </section>

      <p className="text-center text-[11px] leading-relaxed text-slate-600">
        Educational demo — simulates an algorithm, nothing is actually attacked.
        <br />
        <span className="font-mono text-slate-500">
          Space = step · P = pause · R = reset · Enter = start
        </span>
      </p>
    </aside>
  )
}
