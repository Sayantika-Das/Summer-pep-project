import type { SimulatorState } from '../hooks/useSimulator'

export default function RecursionStack({
  target,
  state,
}: {
  target: string
  state: SimulatorState
}) {
  const { stack, status, found } = state
  const hasTarget = target.length > 0

  return (
    <section className="glass-card relative flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
          Recursion stack
        </h2>
        <span className="font-mono text-xs text-slate-500">
          depth {stack.length}/{target.length}
        </span>
      </div>

      <div className="flex-1 overflow-auto font-mono text-sm">
        {!hasTarget && (
          <p className="text-slate-600">Set a target to see the call frames.</p>
        )}

        <div className="flex flex-col gap-1">
          {stack.map((frame, d) => (
            <div
              key={d}
              className={`flex items-center gap-2 rounded-lg border-l-4 px-3 py-2 ${
                frame.matched
                  ? 'border-emerald-400/70 bg-emerald-400/5'
                  : 'border-rose-400/70 bg-rose-400/5'
              }`}
              style={{ marginLeft: d * 18 }}
            >
              <span className="text-cyan-300">recurse({d})</span>
              <span className="text-slate-400">→</span>
              <span className="rounded-md bg-black/40 px-2 py-0.5 font-bold text-white">
                '{frame.char}'
              </span>
              <span className="text-[11px] text-slate-500">
                alphabet[{frame.index}]
              </span>
              <span
                className={`ml-auto text-[11px] font-semibold ${
                  frame.matched ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {frame.matched ? `= target[${d}] ✓` : `≠ target[${d}]`}
              </span>
            </div>
          ))}
        </div>

        {stack.length === target.length && target.length > 0 && (
          <div
            className="mt-2 flex items-center gap-2 rounded-lg border-l-4 border-white/20 bg-white/5 px-3 py-2"
            style={{ marginLeft: target.length * 18 }}
          >
            <span className="text-slate-300">recurse({target.length})</span>
            <span className="text-slate-400">→</span>
            <span className="text-[11px] text-slate-400">base case: full guess reached</span>
            <span
              className={`ml-auto text-[11px] font-bold ${
                found ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {found ? 'match ✓' : 'compare ✗'}
            </span>
          </div>
        )}

        {hasTarget && stack.length === 0 && status === 'idle' && (
          <p className="text-slate-600">
            Hit <span className="text-cyan-300">Start</span> — the first frame is a call to
            recurse(0).
          </p>
        )}
      </div>

      <div className="mt-3 rounded-lg border border-white/5 bg-black/30 p-3 text-[11px] leading-relaxed text-slate-500">
        Each frame owns one position. On a failed branch the frame <em>returns</em> (the char is
        discarded) and the caller tries the next character — that return is the backtrack.
      </div>
    </section>
  )
}
