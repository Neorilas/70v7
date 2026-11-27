import { defineConfig } from "vitest/config"
import path from "path"

export default defineConfig({
  test: {
    environment: "happy-dom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary", "html"],
      include: [
        "lib/**/*.ts",
        "app/api/**/*.ts",
        "middleware.ts",
      ],
      exclude: [
        "node_modules",
        "tests",
        ".next",
        "lib/db.ts",
        "lib/stripe.ts",
        "lib/resend.ts",
        "lib/auth.ts",
        "app/api/auth/\\[...nextauth\\]/**",
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 85,
        statements: 90,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
})
