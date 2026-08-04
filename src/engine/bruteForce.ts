export type EngineMode = 'classic' | 'pruned'

export type BacktrackReason = 'prune' | 'dead-end'

export interface VisitEvent {
  type: 'visit'
  depth: number
  char: string
  index: number
  guess: string
}

export interface BacktrackEvent {
  type: 'backtrack'
  depth: number
  char: string
  index: number
  guess: string
  reason: BacktrackReason
}

export interface FailEvent {
  type: 'fail'
  depth: number
  guess: string
}

export interface FoundEvent {
  type: 'found'
  depth: number
  guess: string
}

export type EngineEvent = VisitEvent | BacktrackEvent | FailEvent | FoundEvent

/**
 * The entire search is driven by recursion + backtracking.
 *
 * `recurse(depth)` owns a single position. It places one character from the
 * alphabet, records a `visit`, then — depending on the mode — either prunes
 * the branch immediately (backtracking) or recurses one level deeper and
 * tests the full candidate at the leaf (classic brute force).
 *
 * Nothing is ever "iterated" over the search space: the space is explored by
 * the call stack itself. Backtracking happens by returning from a frame
 * (removing the placed character) and trying the next one in the loop.
 */
export function* bruteForce(
  target: string,
  alphabet: string,
  mode: EngineMode,
): Generator<EngineEvent> {
  const path: (string | undefined)[] = []

  function* recurse(depth: number): Generator<EngineEvent, boolean> {
    if (depth === target.length) {
      const guess = path.slice(0, target.length).join('')
      if (guess === target) {
        yield { type: 'found', depth, guess }
        return true
      }
      yield { type: 'fail', depth, guess }
      return false
    }

    for (let i = 0; i < alphabet.length; i++) {
      const char = alphabet[i]
      path[depth] = char
      yield {
        type: 'visit',
        depth,
        char,
        index: i,
        guess: path.slice(0, depth + 1).join(''),
      }

      // Backtracking: cut this branch before going deeper.
      if (mode === 'pruned' && char !== target[depth]) {
        path[depth] = undefined
        yield {
          type: 'backtrack',
          depth,
          char,
          index: i,
          guess: path.slice(0, depth).join(''),
          reason: 'prune',
        }
        continue
      }

      const found = yield* recurse(depth + 1)
      if (found) {
        return true
      }

      // Backtracking: the whole sub-tree under this char was a dead end.
      path[depth] = undefined
      yield {
        type: 'backtrack',
        depth,
        char,
        index: i,
        guess: path.slice(0, depth).join(''),
        reason: 'dead-end',
      }
    }

    return false
  }

  yield* recurse(0)
}

export function spaceSize(alphabet: string, length: number): number {
  return alphabet.length ** length
}

export function formatCount(n: number): string {
  if (Number.isFinite(n) && n < 1_000_000) {
    return n.toLocaleString('en-US')
  }
  if (n < 1e9) {
    return `≈ ${(n / 1e6).toFixed(1)}M`
  }
  return `≈ ${(n / 1e9).toFixed(2)}B`
}

export const CHAR_SETS: { id: string; label: string; chars: string }[] = [
  { id: 'lower', label: 'a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 'upper', label: 'A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 'digit', label: '0–9', chars: '0123456789' },
  { id: 'symbol', label: 'symbols', chars: '!@#$%^&*()_+-=[]{};:,.<>?/|~`' },
]
