import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  // The app is hosted under this path, not at a domain root.
  base: "/abbreviation/",
  plugins: [react()],
})
