import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import ControlPanel from './components/ControlPanel'
import GuessDisplay from './components/GuessDisplay'
import StatsPanel from './components/StatsPanel'
import RecursionStack from './components/RecursionStack'
import RecursionTree from './components/RecursionTree'
import EventLog from './components/EventLog'
import HowItWorks from './components/HowItWorks'
import { useSimulator } from './hooks/useSimulator'
import type { EngineMode } from './engine/bruteForce'
import { CHAR_SETS } from './engine/bruteForce'

const DEFAULT_SETS: Record<string, boolean> = { lower: true }

export default function App() {
  const [target, setTarget] = useState('cat')
  const [enabledSets, setEnabledSets] = useState(DEFAULT_SETS)
  const [mode, setMode] = useState<EngineMode>('pruned')
  const [speedIndex, setSpeedIndex] = useState(2)

  const alphabet = useMemo(
    () =>
      CHAR_SETS.filter((s) => enabledSets[s.id])
        .map((s) => s.chars)
        .join(''),
    [enabledSets],
  )

  const toggleSet = (id: string) =>
    setEnabledSets((prev) => ({ ...prev, [id]: !prev[id] }))

  const sim = useSimulator(target, alphabet, mode, speedIndex)
  const { state } = sim

  // Keyboard: Space = step, P = pause/resume, R = reset, Enter = start
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.code === 'Space') {
        e.preventDefault()
        sim.step()
      } else if (e.key === 'p' || e.key === 'P') {
        sim.togglePause()
      } else if (e.key === 'r' || e.key === 'R') {
        sim.reset()
      } else if (e.key === 'Enter') {
        sim.start()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sim])

  return (
    <div className="relative min-h-screen">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 aurora animate-pulse-glow" />
        <div className="absolute bottom-0 left-0 h-72 w-72 aurora opacity-60" />
        <div className="absolute right-0 top-1/3 h-72 w-72 aurora opacity-50" />
        <div className="absolute inset-0 grid-overlay" />
      </div>

      <div className="relative">
        <Header mode={mode} />

        <main className="mx-auto max-w-7xl px-5 pb-16">
          <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
            <ControlPanel
              target={target}
              onTargetChange={setTarget}
              alphabet={alphabet}
              onToggleSet={toggleSet}
              enabledSets={enabledSets}
              mode={mode}
              onModeChange={setMode}
              speedIndex={speedIndex}
              onSpeedChange={setSpeedIndex}
              status={state.status}
              found={state.found}
              onStart={sim.start}
              onTogglePause={sim.togglePause}
              onStep={sim.step}
              onReset={sim.reset}
            />

            <div className="flex flex-col gap-5">
              <GuessDisplay target={target} alphabet={alphabet} state={state} />
              <StatsPanel state={state} />
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <RecursionStack target={target} state={state} />
                <RecursionTree tree={state.tree} />
                <EventLog state={state} />
              </div>
              <HowItWorks />
            </div>
          </div>
        </main>

        <footer className="relative border-t border-white/5 py-6 text-center text-xs text-slate-600">
          Pure recursion + backtracking — one recursive function explores the whole space, one
          return statement prunes it. Educational simulator; nothing is actually attacked.
        </footer>
      </div>
    </div>
  )
}
