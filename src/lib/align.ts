import type { Token } from "./text.ts"

/** For each token, the character positions the abbreviation takes from it. */
export type Alignment = { marks: number[][]; cost: number }

/** Explain `letters` as an abbreviation of `tokens`, as cheaply as possible.
 *
 * `strict` is the rule for building new names: every content word contributes,
 * in order, and only from its front (NAtional BIScuit → NABIS). Otherwise words
 * may be skipped and inner letters used (TeleVision, eXtensible), at a cost. */
export function align(letters: string, tokens: Token[], strict: boolean): Alignment | null {
  const target = letters.toLowerCase()
  const memo = new Map<number, Alignment | null>()

  function solve(position: number, index: number): Alignment | null {
    if (index === tokens.length) return position === target.length ? { marks: [], cost: 0 } : null
    const key = position * (tokens.length + 1) + index
    const cached = memo.get(key)
    if (cached !== undefined) return cached

    const token = tokens[index]
    let best: Alignment | null = null
    const consider = (taken: number[], cost: number) => {
      const rest = solve(position + taken.length, index + 1)
      if (rest && (!best || rest.cost + cost < best.cost)) {
        best = { marks: [taken, ...rest.marks], cost: rest.cost + cost }
      }
    }

    if (token.small) consider([], 0)
    else if (!strict) consider([], 4)

    const taken: number[] = []
    const longest = strict ? (token.small ? 1 : 4) : token.plain.length
    while (taken.length < longest && position + taken.length < target.length) {
      const wanted = target[position + taken.length]
      const at = strict
        ? (token.plain[taken.length] === wanted ? taken.length : -1)
        : token.plain.indexOf(wanted, (taken.at(-1) ?? -1) + 1)
      if (at < 0) break
      taken.push(at)
      consider([...taken], (taken[0] === 0 ? 0 : 3) + (taken.length - 1) + (token.small ? 0.5 : 0))
    }

    memo.set(key, best)
    return best
  }

  return target ? solve(0, 0) : null
}
