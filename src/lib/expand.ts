import { known } from "../data/known.ts"
import { general, themes } from "../data/lexicon.ts"
import type { Role, Vocabulary } from "../data/lexicon.ts"
import { align } from "./align.ts"
import { capitalize, contentTokens, normalizeAbbreviation, positions, tidy, tokenize } from "./text.ts"
import type { Token } from "./text.ts"

export type ExpansionKind = "your phrase" | "in use" | "invented"
export type Expansion = {
  text: string
  kind: ExpansionKind
  /** Positions in `text` of the abbreviation's letters. */
  marks: number[]
}

export const MAX_LETTERS = 12

type Entry = { word: string; weight: number }
type Pools = Record<Role, Map<string, Entry[]>>
/** Roles use up a letter each; quoted-in connectors ("for") do not. */
type Pattern = { slots: string[]; weight: number }

const roles = new Set<string>(Object.keys(general))
const isRole = (slot: string): slot is Role => roles.has(slot)

const letterOf = (word: string) => (/X/.test(word) ? "X" : word[0].toUpperCase())

const openings: Record<number, [string, number][]> = {
  2: [["adj head", 6], ["topic head", 6], ["act head", 4], ["head for plural", 3]],
  3: [["adj topic head", 8], ["adj act head", 7], ["topic act head", 8], ["head for adj plural", 4], ["head of topic act", 4]],
  4: [["adj topic act head", 9], ["topic act and act head", 5], ["head for adj topic act", 6], ["topic act head for plural", 6]],
}

/** Longer names are an ordinary short one plus "for …" and "and …" clauses. */
function patternsFor(length: number): Pattern[] {
  if (length <= 4) return openings[length].map(([slots, weight]) => ({ slots: slots.split(" "), weight }))
  const starts: [string, number][] = [["adj topic head", 3], ["topic act head", 3], ["adj topic act head", 4]]
  const clause: Record<number, string> = { 1: "act", 2: "adj plural", 3: "adj topic act", 4: "adj topic act and act" }
  const patterns = length === 5
    ? [{ slots: "adj topic act and act head".split(" "), weight: 7 }, { slots: "head for adj topic act and act".split(" "), weight: 5 }]
    : []
  for (const [start, weight] of starts) {
    const slots = `${start} for`.split(" ")
    let left = length - (slots.length - 1)
    let first = true
    while (left > 0) {
      const size = left <= 4 ? left : 3
      slots.push(...(first ? [] : ["and"]), ...clause[size].split(" "))
      left -= size
      first = false
    }
    patterns.push({ slots, weight })
  }
  return patterns
}

const singular = (word: string) => word.replace(/ies$/, "y").replace(/([^s])s$/, "$1")

function themesFor(tokens: Token[]) {
  const words = new Set(contentTokens(tokens).flatMap(({ plain }) => [plain, singular(plain)]))
  return Object.values(themes).filter(({ keys }) => keys.split(/\s+/).some((key) => words.has(key)))
}

/** Best guess at which slots one of the user's own words can fill. */
function rolesOf(word: string): Role[] {
  if (/(ing|tion|sion|ment|ness|ship)$/.test(word)) return ["act", "topic"]
  if (/(al|ic|ive|ous|ful|able|ible|ed)$/.test(word)) return ["adj"]
  if (/[^s]s$/.test(word)) return ["plural", "topic"]
  return ["topic", "adj"]
}

function buildPools(context: Token[]): Pools {
  const pools = Object.fromEntries([...roles].map((role) => [role, new Map()])) as Pools
  const add = (role: Role, word: string, weight: number) => {
    const letter = letterOf(word)
    const entries = pools[role].get(letter) ?? []
    if (!entries.some((entry) => entry.word.toLowerCase() === word.toLowerCase())) entries.push({ word, weight })
    pools[role].set(letter, entries)
  }
  const addAll = (vocabulary: Vocabulary, weight: number) => {
    for (const role of roles as Set<Role>) {
      for (const word of vocabulary[role]?.trim().split(/\s+/) ?? []) add(role, word, weight)
    }
  }
  // First come, first kept, so the most relevant source goes in first.
  for (const { text, plain } of contentTokens(context)) {
    if (/^[a-z]{2,}$/.test(plain)) for (const role of rolesOf(plain)) add(role, text, 14)
  }
  for (const theme of themesFor(context)) addAll(theme, 6)
  addAll(general, 1)
  return pools
}

/** Small deterministic generator: the same input always gives the same ideas. */
function randomFrom(seed: string) {
  let state = 2166136261
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function pick(entries: Entry[], random: () => number) {
  let roll = random() * entries.reduce((sum, entry) => sum + entry.weight, 0)
  return entries.find((entry) => (roll -= entry.weight) < 0) ?? entries[entries.length - 1]
}

type Draft = { text: string; marks: number[]; score: number; content: string[]; shape: string }

const SAMPLES_PER_PATTERN = 120

function draftPhrases(letters: string, context: Token[]): Draft[] {
  const pools = buildPools(context)
  const random = randomFrom(`${letters}|${context.map((token) => token.plain).join(" ")}`)
  const drafts = new Map<string, Draft>()

  for (const { slots, weight } of patternsFor(letters.length)) {
    let used = 0
    const choices = slots.map((slot) => (isRole(slot) ? pools[slot].get(letters[used++]) ?? [] : null))
    if (choices.some((entries) => entries?.length === 0)) continue

    for (let sample = 0; sample < SAMPLES_PER_PATTERN; sample++) {
      const content: string[] = []
      let relevance = 0
      const marks: number[] = []
      let text = ""
      slots.forEach((slot, index) => {
        const entries = choices[index]
        if (text) text += " "
        if (!entries) {
          text += slot
          return
        }
        const { word, weight: fit } = pick(entries, random)
        content.push(singular(word.toLowerCase()))
        relevance += fit
        marks.push(text.length + Math.max(0, word.indexOf("X")))
        text += capitalize(word)
      })
      // "Design Design Studio" and "Garden Gardening" read as mistakes.
      const stems = content.map((word) => word.slice(0, 5))
      if (new Set(stems).size < stems.length) continue
      drafts.set(text, { text, marks, content, shape: slots.join(" "), score: weight + (relevance / letters.length) * 3 })
    }
  }
  return [...drafts.values()]
}

/** Take the best draft, then keep marking down ones that repeat its words. */
function pickVaried(drafts: Draft[], count: number): Draft[] {
  const picked: Draft[] = []
  const wordUse = new Map<string, number>()
  const shapeUse = new Map<string, number>()
  const remaining = new Set(drafts)
  while (picked.length < count && remaining.size) {
    let best: Draft | null = null
    let bestScore = -Infinity
    for (const draft of remaining) {
      const repeats = draft.content.reduce((sum, word) => sum + (wordUse.get(word) ?? 0), 0)
      const score = draft.score - repeats * 4 - (shapeUse.get(draft.shape) ?? 0) * 2
      if (score > bestScore) [best, bestScore] = [draft, score]
    }
    if (!best) break
    remaining.delete(best)
    picked.push(best)
    for (const word of best.content) wordUse.set(word, (wordUse.get(word) ?? 0) + 1)
    shapeUse.set(best.shape, (shapeUse.get(best.shape) ?? 0) + 1)
  }
  return picked
}

function explain(text: string, letters: string, kind: ExpansionKind): Expansion {
  const tokens = tokenize(text)
  const marks = align(letters, tokens, false)?.marks
  return { text, kind, marks: marks ? positions(tokens, marks) : [] }
}

/** Phrases an abbreviation could stand for. `context` steers the invented ones. */
export function expand(abbreviation: string, context = "", limit = 6): Expansion[] {
  const full = normalizeAbbreviation(abbreviation)
  const contextTokens = tokenize(context).slice(0, 24)
  const out: Expansion[] = []
  const seen = new Set<string>()
  const add = (expansion: Expansion) => {
    const id = tokenize(expansion.text).map((token) => token.plain).join(" ")
    if (!seen.has(id)) out.push(expansion)
    seen.add(id)
  }

  // The user may have supplied both halves of a perfectly good pair.
  if (full.length > 1 && contextTokens.length > 1 && align(full, contextTokens, true)) {
    add(explain(tidy(context), full, "your phrase"))
  }

  const ampersand = abbreviation.trim().toUpperCase()
  const wanted = new Set(contentTokens(contextTokens).map((token) => singular(token.plain)))
  const overlap = (meaning: string) => tokenize(meaning).filter((token) => wanted.has(singular(token.plain))).length
  const meanings = known.get(ampersand) ?? known.get(full) ?? []
  for (const meaning of [...meanings].sort((a, b) => overlap(b) - overlap(a))) add(explain(meaning, full, "in use"))

  const letters = full.replace(/[^A-Z]/g, "")
  if (letters.length >= 2 && letters.length <= MAX_LETTERS && out.length < limit) {
    for (const { text, marks } of pickVaried(draftPhrases(letters, contextTokens), limit)) {
      add({ text, kind: "invented", marks })
    }
  }
  return out.slice(0, limit)
}
