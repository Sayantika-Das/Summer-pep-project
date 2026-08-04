
# Recursive Brute Force Simulator

<img width="1070" height="907" alt="image" src="https://github.com/user-attachments/assets/61dc05a0-62a7-4909-8574-7760080d7623" />


A visual, educational simulator that cracks a user-supplied target password using **nothing but recursion and backtracking**. Watch the recursion stack grow frame by frame, see every wrong branch get cut in real time, and compare two classic search strategies — side by side in a dark, glassy UI built with React, TypeScript, Tailwind CSS and Vite.

> ⚠️ **Educational tool only.** This is an algorithm visualization — the "target" is a string you type yourself. Nothing is actually attacked.

![Stack](https://img.shields.io/badge/stack-React%20%2B%20TS%20%2B%20Tailwind%20%2B%20Vite-22d3ee)

## ✨ Features

- **Two pure-recursion algorithms**
  - **Classic brute force** — builds every combination and tests each one at the leaf (full search space).
  - **Backtracking (pruned)** — cuts any branch the instant a character is wrong, so recursion only descends on correct prefixes.
- **Live visualization** — character-by-character guess cells (green = correct position, red = wrong), a real-time **recursion stack** with every call frame, a live **recursion tree** of every recursive call, and an event log of every cut, rejection and hit.
- **Live stats** — guesses tested, backtracks, pruned branches, max recursion depth, nodes visited, elapsed time, guesses/second, and a **search-space progress bar**.
- **Full control** — target password, character set (a–z / A–Z / 0–9 / symbols), 5 speed presets (Slow → Instant), Play / Pause, single-step and Reset. **Keyboard shortcuts**: `Space` = step, `P` = pause/resume, `R` = reset, `Enter` = start.
- **Built-in explainer** — a collapsible "How it works" section with pseudocode, complexity analysis and a legend for the recursion tree.
- **Pure engine** — the search space is explored only by the call stack (`src/engine/bruteForce.ts`); the UI simply replays the yielded events.

## 🚀 Getting Started

### Prerequisites

- **Node.js ≥ 20** (developed on Node 24) — [nodejs.org](https://nodejs.org)
- **npm** (ships with Node.js)
- A terminal / VS Code

### 1. Install

```bash
# clone the repository
git clone https://github.com/Sayantika-Das/Summer-pep-project.git
cd Brute-Force-simulator-

# install dependencies
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Open the URL printed in the terminal (default **http://localhost:5173**).

### 3. Use it

1. Type a **target password** (e.g. `cat`) or click a sample chip.
2. Pick a **character set** — the search space size updates live (`alphabet ^ length`).
3. Choose an **algorithm**:
   - **Backtracking (pruned)** — fast, recommended for longer targets.
   - **Classic brute force** — try it with short targets + a small alphabet, e.g. `123` over digits.
4. Set **Speed** and hit **Start attack**.
5. Use **Step ⏭** to advance one event at a time, or **Pause** / **Resume** anytime.

> 💡 For classic mode keep the target short — a 4-letter password over a–z is 26⁴ = 456,976 guesses, which will take a while even on *Instant*.

## 📁 Project Structure

```
bruteforce-simulator/
├─ index.html
├─ package.json
├─ vite.config.ts
├─ postcss.config.js
└─ src/
   ├─ main.tsx                  # React entry
   ├─ App.tsx                   # page layout + wiring
   ├─ index.css                 # Tailwind v4 theme + glass utilities
   ├─ engine/
   │  └─ bruteForce.ts          # ⭐ the recursive backtracking engine (pure generator)
   ├─ hooks/
   │  └─ useSimulator.ts        # React hook that replays generator events step-by-step
   └─ components/
      ├─ Header.tsx
      ├─ ControlPanel.tsx       # target, charset, algorithm, speed, transport controls
      ├─ GuessDisplay.tsx       # live guess cells + status banner
      ├─ StatsPanel.tsx         # guesses / backtracks / pruned / depth / nodes / time
      ├─ RecursionStack.tsx     # live call frames
      └─ EventLog.tsx           # stream of cuts, rejections and hits
```

## 🧠 How the Algorithm Works

The entire search lives in **one recursive function** (`src/engine/bruteForce.ts`):

```ts
function* recurse(depth: number) {
  if (depth === target.length) {
    // base case — a full guess exists, test it
    if (guess === target) return true      // found it
    return false                            // wrong, backtrack
  }

  for (const char of alphabet) {
    place(char)                             // place at this position

    if (mode === 'pruned' && char !== target[depth]) {
      backtrack()                           // ✂ cut — wrong character, don't descend
      continue
    }

    if (yield* recurse(depth + 1)) return true   // descend one level deeper
    backtrack()                             // dead end — try the next character
  }
  return false
}
```

- **Recursion** creates the depth — one call frame owns one password position.
- **Backtracking** is simply *returning* from a frame (discarding the placed character) and letting the caller try the next candidate.
- The function is a **generator**: every `yield` publishes an event (`visit`, `backtrack`, `fail`, `found`). The React hook pulls events at the chosen speed, so the recursion genuinely runs live as you watch — nothing is precomputed.

## 📦 Build for Production

```bash
npm run build      # type-checks + bundles to dist/
npm run preview    # serve the production build locally
npm run lint       # run oxlint
```

## 🛠 Tech Stack

| Layer    | Tool                                       |
| -------- | ------------------------------------------ |
| UI       | React 19                                   |
| Language | TypeScript                                 |
| Styling  | Tailwind CSS v4                            |
| Bundler  | Vite 8                                     |
| Linter   | oxlint                                     |

## 📄 License

MIT


