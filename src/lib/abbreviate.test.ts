import { describe, expect, it } from "vitest"
import { known } from "../data/known.ts"
import { abbreviate } from "./abbreviate.ts"
import { isPronounceable } from "./pronounce.ts"
import { tidy } from "./text.ts"

const texts = (phrase: string) => abbreviate(phrase).map((result) => result.text)
const kindOf = (phrase: string, text: string) => abbreviate(phrase).find((result) => result.text === text)?.kind
const used = (phrase: string, text: string) => {
  const result = abbreviate(phrase).find((candidate) => candidate.text === text)
  return result?.marks.map((at) => tidy(phrase)[at]).join("")
}

describe("abbreviate", () => {
  it.each([
    ["National Aeronautics and Space Administration", "NASA"],
    ["as soon as possible", "ASAP"],
    ["For Your Information", "FYI"],
    ["Too long; didn’t read", "TLDR"],
    ["research & development", "R&D"],
  ])("puts the abbreviation people already use first: %s", (phrase, expected) => {
    expect(abbreviate(phrase)[0]).toMatchObject({ text: expected, kind: "in use" })
  })

  it("finds every abbreviation in the table from its own meaning", () => {
    for (const [key, meanings] of known) {
      for (const meaning of meanings) expect(texts(meaning), meaning).toContain(key)
    }
  })

  it.each([
    ["community garden volunteers", "CGV"],
    ["The Walking Dead", "TWD"],
    ["World War 2", "WW2"],
    ["Route 66", "R66"],
    ["JavaScript", "JS"],
    ["École Polytechnique", "EP"],
    ["to be or not to be", "TBNB"],
    ["Санкт Петербург", "СП"],
  ])("takes sensible initials: %s", (phrase, expected) => {
    expect(texts(phrase)[0]).toBe(expected)
  })

  it.each(["candy in Atlanta", "candy-in-Atlanta", "candy/in/Atlanta", "  candy,in   Atlanta! "])(
    "treats punctuation as a word break: %s", (phrase) => {
      expect(texts(phrase)[0]).toBe("CIA")
      expect(texts(phrase)).toContain("CA")
    })

  it("prefers a result that spells a word", () => {
    expect(abbreviate("sustainable parks and recreation kids")[0]).toMatchObject({ text: "SPARK", kind: "spells a word" })
  })

  it.each([["Federal Express", "FedEx"], ["smoke fog", "Smog"], ["breakfast lunch", "Brunch"]])(
    "blends words: %s", (phrase, expected) => {
      expect(kindOf(phrase, expected)).toBe("blend")
    })

  it("shortens single words and whole phrases with standard forms", () => {
    expect(texts("international")[0]).toBe("Intl.")
    expect(texts("approximately")[0]).toBe("Approx.")
    expect(texts("internationalization")).toContain("i18n")
    expect(texts("Engineering Department")).toContain("Eng. Dept.")
  })

  it("marks the letters it used", () => {
    expect(used("Federal Express", "FedEx")).toBe("FedEx")
    expect(used("smoke fog", "Smog")).toBe("smog")
    expect(used("research & design", "R&D")).toBe("rd")
    expect(used("Don't Panic Now", "DPN")).toBe("DPN")
  })

  it("flags initials that read badly instead of hiding or promoting them", () => {
    expect(abbreviate("Association of Sad Students").at(-1)).toMatchObject({ text: "ASS", kind: "awkward" })
    expect(texts("Association of Sad Students")[0]).toBe("ASAS")
  })

  it("returns distinct results within the limit", () => {
    const results = texts("software tools for growing teams")
    expect(new Set(results.map((text) => text.toLowerCase())).size).toBe(results.length)
    expect(results.length).toBeLessThanOrEqual(8)
    expect(abbreviate("software tools for growing teams", 2)).toHaveLength(2)
  })

  it("has nothing to say about empty or already short input", () => {
    for (const phrase of ["", "   ", "!!!", "sun", "a"]) expect(abbreviate(phrase)).toEqual([])
  })

  it("copes with very long input", () => {
    const start = performance.now()
    expect(abbreviate("extraordinary community of builders ".repeat(50)).length).toBeGreaterThan(0)
    expect(performance.now() - start).toBeLessThan(1000)
  })
})

describe("isPronounceable", () => {
  it.each(["nasa", "radar", "spark", "quest", "brunch", "yoga"])("accepts %s", (word) => {
    expect(isPronounceable(word)).toBe(true)
  })
  it.each(["fbi", "ngst", "xkcd", "tlarn", "ab"])("rejects %s", (word) => {
    expect(isPronounceable(word)).toBe(false)
  })
})
