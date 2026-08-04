export default function Header({ mode }: { mode: 'classic' | 'pruned' }) {
  return (
    <header className="relative">
      <div className="absolute inset-x-0 -top-40 h-80 aurora pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-5 pt-10 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 shadow-[0_10px_40px_-8px_rgba(99,102,241,0.6)]">
              <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
              </svg>
              <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-400 text-[10px] font-bold text-emerald-950">
                R
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Recursive <span className="gradient-text-vibrant">Brute Force</span>
              </h1>
              <p className="text-sm text-slate-400">
                A visual simulator built on nothing but recursion &amp; backtracking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`glass-pill inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide ${
                mode === 'pruned'
                  ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                  : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'pruned' ? 'bg-emerald-400' : 'bg-amber-400'
                } animate-pulse`}
              />
              {mode === 'pruned' ? 'Backtracking (pruned)' : 'Classic brute force'}
            </span>
            <span className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 md:inline-block">
              pure recursion · no shortcuts
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
