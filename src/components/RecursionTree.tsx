import type { NodeStatus, TreeState } from '../hooks/useSimulator'
import { TREE_CAP } from '../hooks/useSimulator'

const STATUS_STYLE: Record<NodeStatus, string> = {
  active: 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200',
  cut: 'border-rose-400/60 bg-rose-400/15 text-rose-300',
  dead: 'border-amber-400/60 bg-amber-400/15 text-amber-200',
  correct: 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200',
  found:
    'border-emerald-300 bg-emerald-400/30 text-white shadow-[0_0_18px_-4px_rgba(52,211,153,0.9)]',
}

const STATUS_LABEL: Record<NodeStatus, string> = {
  active: 'active branch',
  cut: 'pruned — wrong character',
  dead: 'dead end',
  correct: 'correct prefix',
  found: 'matched!',
}

export default function RecursionTree({ tree }: { tree: TreeState }) {
  const renderNode = (id: number) => {
    const node = tree.nodes[id]
    if (!node) return null
    return (
      <div key={id} className={node.depth > 0 ? 'border-l border-white/10 pl-2.5' : ''}>
        <div className="group relative my-0.5 flex items-center gap-1.5">
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold transition-colors ${STATUS_STYLE[node.status]}`}
            title={`depth ${node.depth} · alphabet[${node.index}] = '${node.char}' · ${STATUS_LABEL[node.status]}`}
          >
            {node.char}
          </span>
          <span className="text-[10px] text-slate-600 opacity-0 transition-opacity group-hover:opacity-100">
            d{node.depth}
          </span>
        </div>
        {node.children.length > 0 && node.children.map(renderNode)}
      </div>
    )
  }

  return (
    <section className="glass-card relative flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
          Recursion tree
        </h2>
        <span className="font-mono text-xs text-slate-500">
          {tree.count.toLocaleString('en-US')} nodes
        </span>
      </div>

      <div className="max-h-96 flex-1 overflow-auto rounded-lg border border-white/5 bg-black/40 p-3 font-mono text-sm">
        {tree.rootIds.length === 0 ? (
          <p className="text-xs text-slate-600">
            Every recursive call becomes a chip here — green for matches, red for pruned cuts,
            amber for dead ends.
          </p>
        ) : (
          tree.rootIds.map(renderNode)
        )}
      </div>

      {tree.truncated && (
        <p className="mt-2 text-[11px] text-slate-500">
          Tree truncated — showing the first {TREE_CAP.toLocaleString('en-US')} nodes.
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
        <span className="flex items-center gap-1 text-slate-400">
          <i className="h-2.5 w-2.5 rounded-sm bg-cyan-400/60" /> active
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          <i className="h-2.5 w-2.5 rounded-sm bg-rose-400/60" /> pruned
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          <i className="h-2.5 w-2.5 rounded-sm bg-amber-400/60" /> dead end
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          <i className="h-2.5 w-2.5 rounded-sm bg-emerald-400/60" /> correct / found
        </span>
      </div>
    </section>
  )
}
