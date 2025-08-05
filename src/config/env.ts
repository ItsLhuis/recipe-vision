import "dotenv/config"

import { z } from "zod"

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default("localhost"),

  MONGODB_URI: z.string().min(10, "MONGODB_URI is required"),

  API_RATE_LIMIT_MAX: z.coerce.number().default(100),
  API_RATE_LIMIT_WINDOW: z.coerce.number().default(900000),

  CORS_ORIGIN: z.string().default("http://localhost:3000"),

  UPLOAD_MAX_FILE_SIZE: z.coerce.number().default(10485760),

  OLLAMA_BASE_URL: z.url(),
  OLLAMA_MODEL: z.string().default("llava:7b"),
  OLLAMA_TIMEOUT: z.coerce.number().default(30000),

  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
  LOG_PRETTY: z.preprocess((val) => val === "true", z.boolean()).default(true),

  SWAGGER_ENABLED: z.preprocess((val) => val === "true", z.boolean()).default(true),
  SWAGGER_ROUTE_PREFIX: z.string().default("/docs"),

  HEALTH_CHECK_TIMEOUT: z.coerce.number().default(5000)
})

const _env = envSchema.safeParse(process.env)

if (!_env.success) {
  // eslint-disable-next-line no-console
  console.error("Invalid environment variables:", z.treeifyError(_env.error))
  process.exit(1)
}

export const env = _env.data
