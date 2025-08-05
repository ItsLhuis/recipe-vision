import { resolve } from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "src/**/*.{test,spec}.{js,ts}",
      "src/**/__tests__/**/*.{js,ts}",
      "tests/**/*.{test,spec}.{js,ts}"
    ],
    exclude: ["node_modules", "dist", "coverage"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json"],
      reportsDirectory: "./coverage",
      exclude: [
        "node_modules",
        "dist",
        "coverage",
        "**/*.d.ts",
        "**/*.config.{js,ts}",
        "src/__tests__/**",
        "src/types/**",
        "src/server.ts",
        "tests/helpers/**",
        "tests/setup/**"
      ]
    },
    testTimeout: 10000,
    hookTimeout: 10000,
    watch: false
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src")
    }
  },
  define: {
    "process.env.NODE_ENV": '"test"'
  }
})
