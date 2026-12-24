import { describe, expect, it } from "vitest"
import { general } from "../data/lexicon.ts"
import { expand } from "./expand.ts"
import type { Expansion } from "./expand.ts"

const marked = ({ text, marks }: Expansion) => marks.map((at) => text[at]).join("").toUpperCase()
const invented = (abbreviation: string, context = "", limit = 6) =>
  expand(abbreviation, context, limit).filter((result) => result.kind === "invented")

describe("expand", () => {
  it.each(["NASA", "nasa", "N.A.S.A.", " n a s a "])("knows real meanings however they are typed: %s", (typed) => {
    expect(expand(typed)[0]).toMatchObject({ text: "National Aeronautics and Space Administration", kind: "in use" })
  })

  it("lists several real meanings, and the one matching the context first", () => {
    expect(expand("PR").slice(0, 3).map((result) => result.text)).toEqual(["public relations", "pull request", "personal record"])
    expect(expand("PR", "personal best")[0].text).toBe("personal record")
  })

  it("invents phrases whose marked letters spell the abbreviation, at every length", () => {
    for (const letters of ["MV", "PKZ", "BOLT", "SPARK", "GROWTH", "JOURNEY", "COMPUTER", "ABCDEFGHI", "JKLMNOPQRS", "XYZXYZXYZXY", "ABCDEFGHIJKL"]) {
      const results = invented(letters)
      expect(results, letters).toHaveLength(6)
      expect(new Set(results.map((result) => result.text)).size).toBe(6)
      for (const result of results) expect(marked(result), result.text).toBe(letters)
    }
  })

  it("has words for every letter pair", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    for (const first of alphabet) for (const last of alphabet) {
      expect(invented(first + last, "", 12).length, first + last).toBeGreaterThan(0)
    }
  })

  it("never repeats a word inside one phrase", () => {
    for (const { text } of invented("SSSS", "", 30)) {
      const words = text.toLowerCase().split(" ").filter((word) => word !== "for" && word !== "and")
      expect(new Set(words).size, text).toBe(words.length)
    }
  })

  it("uses the context: its theme and its own words", () => {
    const text = invented("CIA", "candy").map((result) => result.text).join(" ")
    expect(text).toMatch(/Candy/)
    expect(text).toMatch(/Ic|Ingredient|Indulgence|Irresistible/)
    expect(invented("ZB", "zeppelin").some((result) => result.text.includes("Zeppelin"))).toBe(true)
  })

  it("recognises when the context already fits", () => {
    expect(expand("CIA", "candy in Atlanta")[0]).toMatchObject({ text: "candy in Atlanta", kind: "your phrase", marks: [0, 6, 9] })
    expect(expand("CIA", "candy in Boston")[0].kind).not.toBe("your phrase")
  })

  it("is repeatable, and asking for more only appends", () => {
    expect(expand("BOLT", "software")).toEqual(expand("BOLT", "software"))
    expect(expand("BOLT", "software", 18).slice(0, 6)).toEqual(expand("BOLT", "software", 6))
  })

  it("returns nothing it cannot support", () => {
    for (const typed of ["", "?!", "Q", "123", "ABCDEFGHIJKLM"]) expect(expand(typed), typed).toEqual([])
  })
})

describe("lexicon", () => {
  it("covers every letter in each general role", () => {
    for (const [role, words] of Object.entries(general)) {
      const letters = new Set(words.trim().split(/\s+/).map((word) => (word.includes("X") ? "X" : word[0].toUpperCase())))
      expect([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter((letter) => !letters.has(letter)), role).toEqual([])
    }
  })

  it("matches theme keywords as whole words", () => {
    // The old matcher saw "ai" in "captain" and called it technology.
    const topics = (context: string) => invented("KQ", context, 30).map((result) => result.text).join(" ")
    expect(topics("captain")).not.toMatch(/Kernel|Queue/)
    expect(topics("ai")).toMatch(/Kernel|Queue/)
  })
})
