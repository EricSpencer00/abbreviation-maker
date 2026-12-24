import { known, standard } from "../data/known.ts"
import { awkwardWords, targetWords } from "../data/words.ts"
import { align } from "./align.ts"
import { isPronounceable } from "./pronounce.ts"
import { capitalize, contentTokens, positions, tokenize } from "./text.ts"
import type { Token } from "./text.ts"

export type AbbreviationKind =
  | "in use" | "initials" | "spells a word" | "sayable" | "blend" | "short form" | "awkward"

export type Abbreviation = {
  text: string
  kind: AbbreviationKind
  /** Positions in `tidy(phrase)` of the letters that were used. */
  marks: number[]
}

type Candidate = { text: string; kind: AbbreviationKind; score: number; marks: number[][] }

const targets = new Set(targetWords)
const signature = (tokens: Token[]) => contentTokens(tokens).map((token) => token.plain).join(" ")

const knownByPhrase = new Map<string, string[]>()
for (const [key, meanings] of known) {
  for (const meaning of meanings) {
    const id = signature(tokenize(meaning))
    knownByPhrase.set(id, [...(knownByPhrase.get(id) ?? []), key])
  }
}

const range = (length: number) => Array.from({ length }, (_, index) => index)
const emptyMarks = (tokens: Token[]) => tokens.map((): number[] => [])
const isNumber = (token: Token) => /^\p{N}/u.test(token.plain)
/** A number is carried whole: "World War 2" is WW2, "Route 66" is R66. */
const initialMarks = (token: Token) => (isNumber(token) ? range(token.plain.length) : [0])
const read = (tokens: Token[], marks: number[][]) =>
  tokens.map((token, index) => marks[index].map((at) => token.plain[at]).join("")).join("")

function fromInitials(tokens: Token[]): Candidate[] {
  const build = (keep: (token: Token) => boolean, base: number): Candidate => {
    const marks = tokens.map((token) => (keep(token) ? initialMarks(token) : []))
    const text = read(tokens, marks)
    let score = base - Math.max(0, text.length - 4) * 7
    if (targets.has(text)) score += 25
    else if (isPronounceable(text)) score += 8
    return { text: text.toUpperCase(), kind: targets.has(text) ? "spells a word" : "initials", score, marks }
  }

  const content = contentTokens(tokens)
  const skipped = content.length < tokens.length
  const out = [build((token) => !token.small, content.length === 2 ? 82 : 92)]
  if (skipped) {
    // Two letters say very little, so let connectors make it three (CIA, not CA).
    out.push(build(() => true, content.length === 2 ? 90 : 72))
  }
  if (content.length === 2 && tokens.length === 3 && tokens[1].plain === "and") {
    const marks = [[0], [], [0]]
    out.push({ text: `${content[0].plain[0]}&${content[1].plain[0]}`.toUpperCase(), kind: "initials", score: 100, marks })
  }
  return out
}

function fromWords(tokens: Token[]): Candidate[] {
  return targetWords.flatMap((word) => {
    const fit = align(word, tokens, true)
    if (!fit || tokens.some((token) => token.plain === word)) return []
    return [{ text: word.toUpperCase(), kind: "spells a word" as const, score: 100 - fit.cost * 6, marks: fit.marks }]
  })
}

/** Front pieces of every content word, kept when the result can be said aloud. */
function fromPieces(tokens: Token[]): Candidate[] {
  const count = contentTokens(tokens).length
  if (count < 3 || count > 5) return []
  // SPAK needs no help from SPAKI.
  const initials = contentTokens(tokens).map((token) => token.plain[0]).join("")
  if (isPronounceable(initials) && !awkwardWords.has(initials)) return []
  const longest = count === 3 ? 3 : 2
  let partials: { text: string; marks: number[][] }[] = [{ text: "", marks: [] }]
  for (const token of tokens) {
    const lengths = token.small ? [0] : range(Math.min(longest, token.plain.length)).map((n) => n + 1)
    partials = partials.flatMap((partial) => lengths.map((length) => ({
      text: partial.text + token.plain.slice(0, length),
      marks: [...partial.marks, range(length)],
    })))
  }
  return partials.flatMap(({ text, marks }) => {
    if (text.length < 4 || text.length > 7 || targets.has(text) || !isPronounceable(text)) return []
    const lengths = marks.filter((taken) => taken.length).map((taken) => taken.length)
    const uneven = Math.max(...lengths) - Math.min(...lengths)
    const alternates = !/[aeiou]{2}|[^aeiou]{2}/.test(text)
    return [{
      text: text.toUpperCase(), kind: "sayable" as const, marks,
      score: 78 - Math.abs(text.length - 5) * 4 - uneven * 3 + (alternates ? 6 : 0) - (text.length - count) * 2,
    }]
  })
}

/** Opening syllable up to one closing consonant: "federal" → "fed". */
const opening = (word: string) => word.match(/^[^aeiouy]*[aeiouy][^aeiouy]?/)?.[0] ?? word

function fromBlends(tokens: Token[]): Candidate[] {
  const content = contentTokens(tokens)
  if (content.length < 2 || content.length > 3 || content.some(isNumber)) return []
  const out: Candidate[] = []

  const syllables = tokens.map((token) => (token.small ? "" : opening(token.plain)))
  const joined = syllables.map(capitalize).join("")
  if (joined.length <= 9 && syllables.some((part, index) => part && part !== tokens[index].plain)) {
    out.push({
      text: joined, kind: "blend", score: content.length === 2 ? 80 : 70,
      marks: syllables.map((part) => range(part.length)),
    })
  }

  // Portmanteau: smoke + fog → smog.
  const [first, second] = content
  const onset = first.plain.match(/^[^aeiouy]+/)?.[0]
  const from = second.plain.search(/[aeiouy]/)
  if (content.length === 2 && onset && from >= 0 && from < 3 && second.plain.length <= 6) {
    const text = onset + second.plain.slice(from)
    if (text.length >= 4 && text !== first.plain && text !== second.plain && isPronounceable(text)) {
      const marks = tokens.map((token) =>
        token === first ? range(onset.length) : token === second ? range(second.plain.length).slice(from) : [])
      out.push({ text: capitalize(text), kind: "blend", score: 81, marks })
    }
  }
  return out
}

function fromStandard(tokens: Token[]): Candidate[] {
  const content = contentTokens(tokens)
  if (!content.some((token) => standard.has(token.plain)) || content.length > 5) return []
  const marks = emptyMarks(tokens)
  const text = tokens.flatMap((token, index) => {
    if (token.small) return token.plain === "and" ? ["&"] : []
    const short = standard.get(token.plain)
    marks[index] = short ? align(short, [token], false)?.marks[0] ?? [] : range(token.plain.length)
    return [short ? `${capitalize(short)}.` : capitalize(token.text)]
  }).join(" ")
  return [{ text, kind: "short form", score: content.length === 1 ? 120 : 71, marks }]
}

/** One word has no initials to speak of, so shorten the word itself. */
function fromSingle(token: Token): Candidate[] {
  const word = token.plain
  if (word.length < 5 || !/^[a-z]+$/.test(word)) return []
  const out: Candidate[] = []
  if (word.length >= 9) {
    out.push({
      text: `${word[0]}${word.length - 2}${word.at(-1)}`, kind: "short form", score: 70, marks: [[0, word.length - 1]],
    })
  }
  // A dictionary form exists ("mgmt."); home-made ones would only compete with it.
  if (standard.has(word)) return out
  const add = (text: string, score: number, marks: number[]) => {
    if (text.length < word.length && text.length > 1) out.push({ text, kind: "short form", score, marks: [marks] })
  }

  const vowels = [...word.matchAll(/[aeiouy]+/g)]
  // Cut before the 2nd and 3rd vowel: "prof", "approx"; or after the 2nd: "info".
  for (const [cut, score] of [[vowels[1]?.index, 90], [vowels[2]?.index, 84]] as const) {
    if (cut && cut >= 3 && cut <= 6) add(word.slice(0, cut), score, range(cut))
  }
  const open = vowels[1] && vowels[1].index + 1
  if (open && open >= 4 && open <= 5) add(word.slice(0, open), 80, range(open))

  // Consonant skeleton, doubles collapsed: "building" → "bldg"-like forms.
  const bones = range(word.length).filter((at) => at === 0 || (!/[aeiouy]/.test(word[at]) && word[at] !== word[at - 1]))
  const kept = bones.length > 4 ? [...bones.slice(0, 3), bones.at(-1)!] : bones
  if (kept.length >= 3) add(kept.map((at) => word[at]).join(""), 76, kept)

  return out
}

const kindLimit: Partial<Record<AbbreviationKind, number>> = { "spells a word": 3, sayable: 1 }

export function abbreviate(phrase: string, limit = 8): Abbreviation[] {
  // Past a dozen words nothing memorable comes out, and the work stops being instant.
  const tokens = tokenize(phrase).slice(0, 24)
  const content = contentTokens(tokens)
  if (content.length === 0) return []

  const candidates: Candidate[] = (knownByPhrase.get(signature(tokens)) ?? []).map((text) => ({
    text, kind: "in use", score: 200, marks: align(text.replace("&", ""), tokens, false)?.marks ?? emptyMarks(tokens),
  }))
  candidates.push(...fromStandard(tokens))
  if (content.length === 1) {
    if (tokens.length === 1) candidates.push(...fromSingle(tokens[0]))
    else candidates.push(...fromInitials(tokens).filter((candidate) => candidate.text.length > 1))
  } else {
    candidates.push(...fromInitials(tokens), ...fromWords(tokens), ...fromPieces(tokens), ...fromBlends(tokens))
  }

  const isAwkward = ({ text }: Candidate) => awkwardWords.has(text.toLowerCase())
  const ranked = candidates
    .filter((candidate) => candidate.kind === "in use" || candidate.kind === "initials" || !isAwkward(candidate))
    .map((candidate): Candidate =>
      candidate.kind === "initials" && isAwkward(candidate) ? { ...candidate, kind: "awkward", score: 0 } : candidate)
    .sort((a, b) => b.score - a.score || a.text.length - b.text.length || (a.text < b.text ? -1 : 1))

  const seen = new Set([content.length === 1 ? content[0].plain : ""])
  const used: Partial<Record<AbbreviationKind, number>> = {}
  const picked: Candidate[] = []
  for (const candidate of ranked) {
    const id = candidate.text.toLowerCase().replace(/[^\p{L}\p{N}&]/gu, "")
    const count = used[candidate.kind] ?? 0
    if (seen.has(id) || count >= (kindLimit[candidate.kind] ?? Infinity)) continue
    seen.add(id)
    used[candidate.kind] = count + 1
    picked.push(candidate)
  }
  // An awkward warning is worth more than the last ordinary suggestion.
  const warnings = picked.filter((candidate) => candidate.kind === "awkward")
  const rest = picked.filter((candidate) => candidate.kind !== "awkward")
  return [...rest.slice(0, Math.max(0, limit - warnings.length)), ...warnings].slice(0, limit).map(({ text, kind, marks }) => ({
    text, kind, marks: positions(tokens, marks),
  }))
}
