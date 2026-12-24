# /abbreviation

A small phrase and abbreviation generator that works in both directions.

- **Phrase → abbreviations.** "Federal Express" gives `FE`, `FedEx`.
- **Abbreviation → phrases.** "NASA" gives its real meaning, then invented ones.
- **Both.** The phrase sets the theme: `CIA` with "candy" gives "Candy Icing Alliance". If the phrase already fits the abbreviation, it says so.

Everything runs in the browser. There is no backend, account, analytics, or API key, and nothing you type is sent or stored.

## What the labels mean

| Label | Meaning |
| --- | --- |
| in use | A real abbreviation, from a built-in table of a couple of hundred common ones |
| initials | First letters, with and without connectors such as "of" and "in" |
| spells a word | Front letters of each word that land on an English word, such as `SPARK` |
| sayable | Front letters that are not a word but can be said aloud |
| blend | Opening syllables (`FedEx`) or a portmanteau (`Smog`) |
| short form | Standard shortenings (`Eng. Dept.`, `Intl.`) and forms like `i18n` |
| reads badly | Initials that spell something you may not want on a sign |
| your phrase | The phrase you typed already fits the abbreviation |
| invented | Made up from a word list. Not a real organization, as far as the app knows |

## Limits

- Suggestions come from hand-written English word lists and rules, not a language model or a web search. Invented phrases are grammatical more often than they are meaningful.
- An abbreviation missing from the built-in table gets only invented phrases, even if it has a real meaning.
- Phrases are invented for 2 to 12 letters, A to Z. Digits are used to look up real meanings (`W3C`) and otherwise ignored.
- The same input always gives the same results. "More ideas" shows further down the list, up to 30.

## Development

```sh
npm install
npm run dev       # local server, at /abbreviation/
npm test          # unit and component tests
npm run lint
npm run build     # type-check and build to dist/
```

The build expects to be hosted under `/abbreviation/`. Change `base` in `vite.config.ts` to host it elsewhere.

## Where things are

- `src/lib/abbreviate.ts`: phrase → abbreviations. Each strategy proposes scored candidates, which are ranked together.
- `src/lib/expand.ts`: abbreviation → phrases, built from patterns such as adjective, topic, activity, organization.
- `src/lib/align.ts`: works out which letters of a phrase an abbreviation uses.
- `src/data/`: the known abbreviations, word lists and themes. Adding a line here is the easiest way to improve results.
