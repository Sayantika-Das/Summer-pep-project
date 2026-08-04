import { useCallback, useEffect, useRef, useState } from 'react'
import type { EngineEvent, EngineMode } from '../engine/bruteForce'
import { bruteForce } from '../engine/bruteForce'

export type RunStatus = 'idle' | 'running' | 'paused' | 'done'

export interface Frame {
  char: string
  index: number
  matched: boolean
}

export interface LogEntry {
  id: number
  kind: 'backtrack' | 'fail' | 'found'
  text: string
}

export type NodeStatus = 'active' | 'cut' | 'dead' | 'correct' | 'found'

export interface TreeNode {
  id: number
  char: string
  index: number
  depth: number
  parentId: number | null
  status: NodeStatus
  children: number[]
}

export interface TreeState {
  nodes: Record<number, TreeNode>
  rootIds: number[]
  nodeStack: number[]
  count: number
  truncated: boolean
}

export const TREE_CAP = 400

function emptyTree(): TreeState {
  return { nodes: {}, rootIds: [], nodeStack: [], count: 0, truncated: false }
}

export interface SimulatorState {
  status: RunStatus
  guesses: number
  backtracks: number
  prunes: number
  nodes: number
  maxDepth: number
  stack: Frame[]
  path: string
  lastGuess: string
  found: boolean
  log: LogEntry[]
  logSeq: number
  elapsedMs: number
  rate: number
  action: string
  tree: TreeState
}

const MAX_LOG = 60

export interface SpeedPreset {
  label: string
  batch: number
  interval: number
}

export const SPEEDS: SpeedPreset[] = [
  { label: 'Slow', batch: 1, interval: 480 },
  { label: 'Medium', batch: 3, interval: 140 },
  { label: 'Fast', batch: 20, interval: 50 },
  { label: 'Turbo', batch: 800, interval: 16 },
  { label: 'Instant', batch: 200_000, interval: 16 },
]

function initialState(): SimulatorState {
  return {
    status: 'idle',
    guesses: 0,
    backtracks: 0,
    prunes: 0,
    nodes: 0,
    maxDepth: 0,
    stack: [],
    path: '',
    lastGuess: '',
    found: false,
    log: [],
    logSeq: 0,
    elapsedMs: 0,
    rate: 0,
    action: 'Ready — pick a target, then start the attack.',
    tree: emptyTree(),
  }
}

function buildLogEntry(seq: number, ev: EngineEvent): LogEntry | null {
  switch (ev.type) {
    case 'backtrack':
      return {
        id: seq + 1,
        kind: 'backtrack',
        text:
          ev.reason === 'prune'
            ? `cut '${ev.char}' at depth ${ev.depth} — wrong position`
            : `dead end under '${ev.char}' at depth ${ev.depth} — backtracking`,
      }
    case 'fail':
      return { id: seq + 1, kind: 'fail', text: `✗ "${ev.guess}" rejected` }
    case 'found':
      return { id: seq + 1, kind: 'found', text: `✓ PASSWORD FOUND: "${ev.guess}"` }
    default:
      return null
  }
}

export interface SimulatorControls {
  state: SimulatorState
  start: () => void
  togglePause: () => void
  step: () => void
  reset: () => void
}

export function useSimulator(
  target: string,
  alphabet: string,
  mode: EngineMode,
  speedIndex: number,
): SimulatorControls {
  const genRef = useRef<Generator<EngineEvent> | null>(null)
  const accRef = useRef<SimulatorState>(initialState())
  const [snapshot, setSnapshot] = useState<SimulatorState>(accRef.current)

  const latest = useRef({ target, alphabet, mode, speedIndex })
  latest.current = { target, alphabet, mode, speedIndex }

  const startedAtRef = useRef(0)
  const pausedAtRef = useRef(0)
  const pauseMsRef = useRef(0)

  const commit = useCallback(() => {
    setSnapshot({ ...accRef.current })
  }, [])

  const beginRun = useCallback(() => {
    const { target: t, alphabet: a, mode: m } = latest.current
    if (!t) return null
    accRef.current = initialState()
    accRef.current.status = 'running'
    genRef.current = bruteForce(t, a, m)
    startedAtRef.current = performance.now()
    pauseMsRef.current = 0
    pausedAtRef.current = 0
    return genRef.current
  }, [])

  const processBatch = useCallback(
    (gen: Generator<EngineEvent>, batch: number, now: number): boolean => {
      const s = accRef.current
      s.elapsedMs = now - startedAtRef.current - pauseMsRef.current
      const logBuffer: LogEntry[] = []
      let stopLogging = s.log.length >= MAX_LOG
      let done = false

      for (let n = 0; n < batch; n++) {
        const r = gen.next()
        if (r.done) {
          done = true
          break
        }
        const ev = r.value
        s.nodes++
        const tree = s.tree

        switch (ev.type) {
          case 'visit': {
            s.stack = s.stack.slice(0, ev.depth)
            s.stack[ev.depth] = {
              char: ev.char,
              index: ev.index,
              matched: ev.char === target[ev.depth],
            }
            s.path = ev.guess
            s.lastGuess = ev.guess
            if (s.stack.length > s.maxDepth) s.maxDepth = s.stack.length
            s.action = `placing '${ev.char}' at depth ${ev.depth} (alphabet[${ev.index}])`

            if (tree.count < TREE_CAP) {
              const nodeStack = tree.nodeStack.slice(0, ev.depth)
              const parentId = ev.depth > 0 ? nodeStack[ev.depth - 1] : null
              const node: TreeNode = {
                id: s.nodes,
                char: ev.char,
                index: ev.index,
                depth: ev.depth,
                parentId,
                status: 'active',
                children: [],
              }
              tree.nodes[node.id] = node
              tree.count++
              if (parentId != null && tree.nodes[parentId]) {
                tree.nodes[parentId].children.push(node.id)
              } else {
                tree.rootIds.push(node.id)
              }
              nodeStack[ev.depth] = node.id
              tree.nodeStack = nodeStack
            } else {
              tree.truncated = true
            }
            break
          }
          case 'backtrack': {
            s.backtracks++
            if (ev.reason === 'prune') s.prunes++
            s.stack = s.stack.slice(0, ev.depth)
            s.path = ev.guess
            s.action =
              ev.reason === 'prune'
                ? `backtrack — '${ev.char}' ≠ '${target[ev.depth]}' at depth ${ev.depth}, branch cut`
                : `backtrack — dead end under '${ev.char}' at depth ${ev.depth}`

            const deadId = tree.nodeStack[ev.depth]
            if (deadId != null && tree.nodes[deadId]) {
              tree.nodes[deadId].status = ev.reason === 'prune' ? 'cut' : 'dead'
            }
            tree.nodeStack = tree.nodeStack.slice(0, ev.depth)
            break
          }
          case 'fail': {
            s.guesses++
            s.lastGuess = ev.guess
            s.action = `"${ev.guess}" rejected at depth ${ev.depth}`
            const lastId = tree.nodeStack[target.length - 1]
            if (lastId != null && tree.nodes[lastId]) {
              tree.nodes[lastId].status = 'dead'
            }
            break
          }
          case 'found': {
            s.guesses++
            s.found = true
            s.lastGuess = ev.guess
            s.action = `match at depth ${ev.depth}: "${ev.guess}"`
            for (const id of tree.nodeStack) {
              const n = tree.nodes[id]
              if (n) n.status = 'correct'
            }
            const lastId = tree.nodeStack[target.length - 1]
            if (lastId != null && tree.nodes[lastId]) {
              tree.nodes[lastId].status = 'found'
            }
            break
          }
        }

        if (!stopLogging) {
          const entry = buildLogEntry(s.logSeq, ev)
          if (entry) {
            s.logSeq = entry.id
            logBuffer.push(entry)
            if (s.log.length + logBuffer.length >= MAX_LOG) {
              stopLogging = true
            }
          }
        }
      }

      if (logBuffer.length > 0) {
        s.log = [...s.log, ...logBuffer].slice(-MAX_LOG)
      }

      if (s.guesses > 0 && s.elapsedMs > 0) {
        s.rate = Math.round((s.guesses / s.elapsedMs) * 1000)
      }

      return done
    },
    [target],
  )

  const finish = useCallback(() => {
    const s = accRef.current
    s.status = 'done'
    if (!s.found) {
      s.action = 'Search space exhausted — no match found.'
      s.logSeq += 1
      s.log = [
        ...s.log.slice(-(MAX_LOG - 1)),
        { id: s.logSeq, kind: 'fail', text: 'Search space exhausted — no match.' },
      ]
    } else {
      s.action = `PASSWORD FOUND: "${s.lastGuess}" in ${s.guesses} guess${s.guesses === 1 ? '' : 'es'}`
    }
    pauseMsRef.current = 0
    pausedAtRef.current = 0
  }, [])

  const tick = useCallback(() => {
    const gen = genRef.current
    if (!gen) return
    const preset = SPEEDS[latest.current.speedIndex] ?? SPEEDS[3]
    if (processBatch(gen, preset.batch, performance.now())) {
      finish()
    }
    commit()
  }, [processBatch, finish, commit])

  useEffect(() => {
    if (accRef.current.status !== 'running') return
    const preset = SPEEDS[latest.current.speedIndex] ?? SPEEDS[3]
    const id = setInterval(tick, preset.interval)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, snapshot.status])

  const start = useCallback(() => {
    if (beginRun()) commit()
  }, [beginRun, commit])

  const togglePause = useCallback(() => {
    const s = accRef.current
    if (s.status === 'running') {
      pausedAtRef.current = performance.now()
      s.status = 'paused'
    } else if (s.status === 'paused') {
      pauseMsRef.current += performance.now() - pausedAtRef.current
      s.status = 'running'
    }
    commit()
  }, [commit])

  const step = useCallback(() => {
    let s = accRef.current
    if (s.status === 'done') return
    if (s.status === 'idle') {
      if (!beginRun()) return
      s = accRef.current
    } else {
      pauseMsRef.current += performance.now() - pausedAtRef.current
    }
    s.status = 'paused'
    const gen = genRef.current
    if (gen && processBatch(gen, 1, performance.now())) {
      finish()
    }
    commit()
  }, [beginRun, processBatch, finish, commit])

  const reset = useCallback(() => {
    genRef.current = null
    pauseMsRef.current = 0
    pausedAtRef.current = 0
    accRef.current = initialState()
    commit()
  }, [commit])

  useEffect(() => {
    const s = accRef.current
    if (s.status !== 'idle' && s.status !== 'done') {
      reset()
    }
  }, [target, alphabet, mode, reset])

  return { state: snapshot, start, togglePause, step, reset }
}
