import { env } from "@/config/env"

import { buildApp } from "./app"

import { logger } from "@/utils/logger"

import { connectDatabase } from "@/database/connection"

const start = async () => {
  try {
    await connectDatabase()

    const app = await buildApp()

    const port = parseInt(String(env.PORT || "3000"), 10)
    const host = env.HOST || "localhost"

    await app.listen({ port, host })

    logger.info(`Server running on http://${host}:${port}`)
    logger.info(`API Documentation available at http://${host}:${port}/docs`)
  } catch (error) {
    if (env.NODE_ENV === "production") {
      logger.error("Error starting server:", error)
      process.exit(1)
    }

    // eslint-disable-next-line no-console
    console.error("Error starting server:", error)
    process.exit(1)
  }
}

process.on("SIGINT", async () => {
  logger.info("Received SIGINT, shutting down gracefully...")
  process.exit(0)
})

process.on("SIGTERM", async () => {
  logger.info("Received SIGTERM, shutting down gracefully...")
  process.exit(0)
})

start().catch((error) => {
  logger.error("Failed to start server:", error)
  process.exit(1)
})
