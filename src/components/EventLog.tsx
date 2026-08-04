import type { SimulatorState } from '../hooks/useSimulator'

const KIND_COLOR: Record<string, string> = {
  backtrack: 'text-amber-300',
  fail: 'text-rose-300',
  found: 'text-emerald-300',
}

export default function EventLog({ state }: { state: SimulatorState }) {
  return (
    <section className="glass-card relative flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
          Event log
        </h2>
        <span className="font-mono text-xs text-slate-500">{state.log.length} entries</span>
      </div>

      <div className="flex-1 overflow-auto rounded-lg border border-white/5 bg-black/40">
        {state.log.length === 0 ? (
          <p className="p-4 font-mono text-xs text-slate-600">
            No events yet — backtracking and rejections will stream in here.
          </p>
        ) : (
          <ul className="flex max-h-80 flex-col gap-0.5 overflow-y-auto p-2 font-mono text-xs">
            {state.log.map((entry) => (
              <li
                key={entry.id}
                className={`flex items-start gap-2 rounded-md px-2 py-1 transition hover:bg-white/5 ${
                  KIND_COLOR[entry.kind] ?? 'text-slate-300'
                } ${entry.kind === 'found' ? 'bg-emerald-400/10 font-bold' : ''}`}
              >
                <span className="shrink-0 select-none text-slate-600">
                  #{entry.id}
                </span>
                <span className="break-all">{entry.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
