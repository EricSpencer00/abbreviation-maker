import { useMemo, useState } from "react"
import type { FormEvent, ReactNode } from "react"
import { abbreviate } from "./lib/abbreviate.ts"
import { expand, MAX_LETTERS } from "./lib/expand.ts"
import { normalizeAbbreviation, tidy } from "./lib/text.ts"

type Query = { phrase: string; abbreviation: string }

const examples: { label: string; query: Query }[] = [
  { label: "Federal Express", query: { phrase: "Federal Express", abbreviation: "" } },
  { label: "NASA", query: { phrase: "", abbreviation: "NASA" } },
  { label: "CIA + candy in Atlanta", query: { phrase: "candy in Atlanta", abbreviation: "CIA" } },
]

const PAGE = 6
const MAX_IDEAS = 30

export default function App() {
  const [phrase, setPhrase] = useState("")
  const [abbreviation, setAbbreviation] = useState("")
  const [query, setQuery] = useState<Query | null>(null)
  const [ideas, setIdeas] = useState(PAGE)

  function run(next: Query) {
    setPhrase(next.phrase)
    setAbbreviation(next.abbreviation)
    setQuery({ phrase: tidy(next.phrase), abbreviation: next.abbreviation.trim() })
    setIdeas(PAGE)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (phrase.trim() || abbreviation.trim()) run({ phrase, abbreviation })
  }

  const shortened = useMemo(() => (query?.phrase ? abbreviate(query.phrase) : []), [query])
  const expanded = useMemo(
    () => (query?.abbreviation ? expand(query.abbreviation, query.phrase, ideas) : []),
    [query, ideas],
  )

  return (
    <div className="shell">
      <header>
        <h1>/abbreviation</h1>
        <p>Turn a phrase into abbreviations, or an abbreviation into phrases.</p>
      </header>

      <main>
        <form onSubmit={submit}>
          <label className="field">
            <span>Phrase</span>
            <input
              value={phrase}
              onChange={(event) => setPhrase(event.target.value)}
              placeholder="candy in Atlanta"
              autoComplete="off"
              maxLength={200}
            />
          </label>
          <label className="field">
            <span>Abbreviation</span>
            <input
              value={abbreviation}
              onChange={(event) => setAbbreviation(event.target.value)}
              placeholder="CIA"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
            />
          </label>
          <button className="primary" disabled={!phrase.trim() && !abbreviation.trim()}>Generate</button>
        </form>

        <p className="examples">
          Fill in either one. With both, the phrase sets the theme. Try{" "}
          {examples.map(({ label, query: example }) => (
            <button key={label} type="button" onClick={() => run(example)}>{label}</button>
          ))}
        </p>

        <div className="results" aria-live="polite">
          {query?.phrase && (
            <Results title="Abbreviations" subject={query.phrase} empty="That is already about as short as it gets. Try a longer word or a few words.">
              {shortened.map(({ text, kind, marks }) => (
                <Result key={text} text={text} kind={kind}>
                  <strong>{text}</strong>
                  <p><Marked text={query.phrase} marks={marks} /></p>
                </Result>
              ))}
            </Results>
          )}
          {query?.abbreviation && (
            <Results title="Phrases" subject={query.abbreviation} empty={explainEmpty(query.abbreviation)}>
              {expanded.map(({ text, kind, marks }) => (
                <Result key={text} text={text} kind={kind}>
                  <p className="phrase"><Marked text={text} marks={marks} /></p>
                </Result>
              ))}
              {expanded.length === ideas && ideas < MAX_IDEAS && (
                <li className="more"><button type="button" onClick={() => setIdeas(ideas + PAGE)}>More ideas</button></li>
              )}
            </Results>
          )}
        </div>
      </main>

      <footer>
        Results marked “in use” are real. The rest are generated here in your browser; nothing you type is sent anywhere.
      </footer>
    </div>
  )
}

function explainEmpty(abbreviation: string) {
  const letters = normalizeAbbreviation(abbreviation).replace(/[^A-Z]/g, "").length
  if (letters > MAX_LETTERS) return `That is a lot of letters. Phrases work for up to ${MAX_LETTERS}.`
  return "Enter at least two letters from A to Z."
}

function Results({ title, subject, empty, children }: {
  title: string
  subject: string
  empty: string
  children: ReactNode[]
}) {
  const hasResults = children.flat().some(Boolean)
  return (
    <section aria-label={title}>
      <h2>{title} <span>for {subject}</span></h2>
      {hasResults ? <ul>{children}</ul> : <p className="empty">{empty}</p>}
    </section>
  )
}

function Result({ text, kind, children }: { text: string; kind: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access can be refused; the text is still there to select.
    }
  }

  return (
    <li className="result">
      <div>{children}</div>
      <small className={`kind ${kind.replaceAll(" ", "-")}`}>{kind === "awkward" ? "reads badly" : kind}</small>
      <button type="button" className="copy" onClick={copy} aria-label={`Copy ${text}`}>{copied ? "Copied" : "Copy"}</button>
    </li>
  )
}

/** The text with the letters the abbreviation uses picked out. */
function Marked({ text, marks }: { text: string; marks: number[] }) {
  const marked = new Set(marks)
  const runs: { text: string; on: boolean }[] = []
  for (let index = 0; index < text.length; index++) {
    const on = marked.has(index)
    const last = runs.at(-1)
    if (last?.on === on) last.text += text[index]
    else runs.push({ text: text[index], on })
  }
  return runs.map((run, index) => (run.on ? <b key={index}>{run.text}</b> : run.text))
}
