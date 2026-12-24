import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import App from "./App.tsx"

afterEach(cleanup)

function generate(phrase: string, abbreviation: string) {
  render(<App />)
  fireEvent.change(screen.getByLabelText("Phrase"), { target: { value: phrase } })
  fireEvent.change(screen.getByLabelText("Abbreviation"), { target: { value: abbreviation } })
  fireEvent.click(screen.getByRole("button", { name: "Generate" }))
}
const panel = (name: string) => within(screen.getByRole("region", { name }))
const copies = (name: string) => panel(name).getAllByRole("button", { name: /^Copy / })

describe("App", () => {
  it("starts empty with nothing to submit", () => {
    render(<App />)
    expect(screen.getByRole("button", { name: "Generate" })).toHaveProperty("disabled", true)
    expect(screen.queryByRole("region")).toBeNull()
  })

  it("abbreviates a phrase", () => {
    generate("Federal Express", "")
    expect(panel("Abbreviations").getByText("FedEx")).toBeTruthy()
    expect(screen.queryByRole("region", { name: "Phrases" })).toBeNull()
  })

  it("suggests phrases for an abbreviation, and more on request", () => {
    generate("", "nasa")
    expect(panel("Phrases").getByRole("button", { name: "Copy National Aeronautics and Space Administration" })).toBeTruthy()
    expect(panel("Phrases").getByText("in use")).toBeTruthy()
    expect(screen.queryByRole("region", { name: "Abbreviations" })).toBeNull()

    expect(copies("Phrases")).toHaveLength(6)
    fireEvent.click(screen.getByRole("button", { name: "More ideas" }))
    expect(copies("Phrases")).toHaveLength(12)
  })

  it("answers both ways when given both", () => {
    generate("candy in Atlanta", "CIA")
    expect(panel("Abbreviations").getByRole("button", { name: "Copy CIA" })).toBeTruthy()
    expect(panel("Phrases").getByText("your phrase")).toBeTruthy()
  })

  it("explains itself when it has no answer", () => {
    generate("sun", "123")
    expect(panel("Abbreviations").getByText(/already about as short/)).toBeTruthy()
    expect(panel("Phrases").getByText(/at least two letters/)).toBeTruthy()
  })

  it("explains the length limit", () => {
    generate("", "ABCDEFGHIJKLMNOP")
    expect(panel("Phrases").getByText(/up to 12/)).toBeTruthy()
  })

  it("runs an example in one click", () => {
    render(<App />)
    fireEvent.click(screen.getByRole("button", { name: "Federal Express" }))
    expect(screen.getByLabelText("Phrase")).toHaveProperty("value", "Federal Express")
    expect(panel("Abbreviations").getByText("FedEx")).toBeTruthy()
  })

  it("copies a result", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } })
    generate("Federal Express", "")
    fireEvent.click(screen.getByRole("button", { name: "Copy FedEx" }))
    expect(writeText).toHaveBeenCalledWith("FedEx")
    expect(await screen.findByText("Copied")).toBeTruthy()
    vi.unstubAllGlobals()
  })
})
