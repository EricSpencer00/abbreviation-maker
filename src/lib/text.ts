export type Token = {
  /** As typed, minus surrounding punctuation. */
  text: string
  /** Lower-case, accents removed, same length as `text`. */
  plain: string
  /** Where each character sits in the tidied phrase. */
  at: number[]
  /** Connector ("of", "the") that initials normally skip. */
  small: boolean
}

const connectors = new Set(
  "a an and as at by de for from in into is la of on or per that the to via with".split(" "),
)
const articles = new Set(["a", "an", "the", "and", "or"])
const ligatures: Record<string, string> = { æ: "a", œ: "o", ø: "o", ł: "l", đ: "d", ð: "d", þ: "t", ß: "s", ı: "i" }

/** Lower-case with Latin accents folded, one output character per input one. */
export function fold(value: string) {
  return Array.from(value.normalize("NFC"), (char) => {
    const lower = char.toLowerCase()
    const base = lower.normalize("NFD")[0]
    return ligatures[lower] ?? (/[a-z]/.test(base) ? base : lower[0])
  }).join("")
}

type Piece = { text: string; at: number[] }

function split(phrase: string): Piece[] {
  const pieces: Piece[] = []
  for (const match of phrase.matchAll(/&|\p{L}[\p{L}\p{M}'’]*|\p{N}+(?:\.\p{N}+)*/gu)) {
    if (match[0] === "&") {
      pieces.push({ text: "and", at: [match.index, match.index, match.index] })
      continue
    }
    const at = Array.from(match[0], (_, index) => match.index + index).filter((index) => !/['’]/.test(phrase[index]))
    const text = at.map((index) => phrase[index]).join("")
    // "JavaScript" is two words for our purposes; "McKay" and "iPhone" are not.
    const hump = text.search(/(?<=\p{Ll}{3})\p{Lu}\p{Ll}{2}/u)
    if (hump > 0) pieces.push({ text: text.slice(0, hump), at: at.slice(0, hump) }, { text: text.slice(hump), at: at.slice(hump) })
    else pieces.push({ text, at })
  }
  return pieces
}

/** Canonical spacing and accents; token positions refer to this form. */
export const tidy = (phrase: string) => phrase.normalize("NFC").trim().replace(/\s+/g, " ")

export function tokenize(phrase: string): Token[] {
  const pieces = split(tidy(phrase))
  const plain = pieces.map(({ text }) => fold(text))
  // "To be or not to be" has nothing else to use if every word is a connector.
  const allSmall = plain.every((word) => connectors.has(word))
  return pieces.map(({ text, at }, index) => ({
    text,
    at,
    plain: plain[index],
    // A leading preposition carries meaning ("In my opinion" is IMO).
    small: !allSmall && connectors.has(plain[index]) && (index > 0 || articles.has(plain[index])),
  }))
}

/** Turn per-token marks into positions in the tidied phrase. */
export const positions = (tokens: Token[], marks: number[][]) =>
  [...new Set(tokens.flatMap((token, index) => (marks[index] ?? []).map((mark) => token.at[mark])))]

export const contentTokens = (tokens: Token[]) => tokens.filter((token) => !token.small)

/** Letters and digits of an abbreviation: "N.A.S.A." and "nasa" are both NASA. */
export const normalizeAbbreviation = (value: string) => fold(value).replace(/[^a-z0-9]/g, "").toUpperCase()

export const capitalize = (word: string) => (/X/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1))
