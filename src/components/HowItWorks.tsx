const PSEUDOCODE = `function bruteForce(depth):
  if depth == target.length:
    if guess == target:  →  FOUND
    else:                →  return (backtrack)

  for each char in alphabet:
    guess[depth] = char            # recurse down
    if pruned and char != target[depth]:
      continue                     # ✂ cut — skip before descending
    bruteForce(depth + 1)          # the recursive call
    guess[depth] = null            # backtrack — undo and try next char`

export default function HowItWorks() {
  return (
    <section className="glass-card relative p-6">
      <details className="group">
        <summary className="flex cursor-pointer items-center justify-between gap-4 select-none">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              How it works — recursion &amp; backtracking
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              The entire search is one function calling itself. Backtracking is just returning.
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400 transition group-open:rotate-180">
            ⌄
          </span>
        </summary>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 text-sm leading-relaxed text-slate-300">
            <p>
              <span className="font-semibold text-cyan-300">Recursion</span> creates the depth.
              Every call frame <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-xs text-cyan-200">
                bruteForce(depth)</code> owns exactly one position of the password. It picks a
              character, then calls itself for the <em>next</em> position — so the number of
              stacked frames is the password length.
            </p>
            <p>
              <span className="font-semibold text-emerald-300">Backtracking</span> is the
              homecoming. When a branch is wrong, the frame simply <em>returns</em> and the
              caller discards its character (<code className="rounded bg-black/40 px-1 py-0.5 font-mono text-xs text-amber-200">
                guess[depth] = null</code>) and tries the next letter. One return statement is the
              whole pruning engine.
            </p>
            <p>
              The engine in <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-xs text-slate-200">
                src/engine/bruteForce.ts</code> is a <em>generator</em>: every step{' '}
              <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-xs text-fuchsia-300">yield</code>s
              an event (<span className="text-cyan-300">visit</span>,{' '}
              <span className="text-amber-300">backtrack</span>,{' '}
              <span className="text-rose-300">reject</span>,{' '}
              <span className="text-emerald-300">found</span>) that the UI replays live. Nothing is
              precomputed — the recursion genuinely runs as you watch.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs leading-relaxed text-slate-300">
              {PSEUDOCODE}
            </pre>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-amber-300">Classic brute force</p>
                <p className="mt-1 text-slate-400">
                  O(alphabet<sup>length</sup>) — explores the whole space, one candidate per leaf.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-emerald-300">Backtracking (pruned)</p>
                <p className="mt-1 text-slate-400">
                  O(alphabet × length) here — only correct prefixes ever descend.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
              <p className="font-semibold text-slate-300">Keyboard shortcuts</p>
              <p className="mt-1 font-mono">
                <kbd className="rounded bg-black/40 px-1.5 py-0.5">Space</kbd> step ·{' '}
                <kbd className="rounded bg-black/40 px-1.5 py-0.5">P</kbd> pause / resume ·{' '}
                <kbd className="rounded bg-black/40 px-1.5 py-0.5">R</kbd> reset ·{' '}
                <kbd className="rounded bg-black/40 px-1.5 py-0.5">Enter</kbd> start
              </p>
            </div>
          </div>
        </div>
      </details>
    </section>
  )
}
