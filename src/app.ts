import { env } from "@/config/env"

import Fastify, { type FastifyInstance } from "fastify"

import cors from "@fastify/cors"
import helmet from "@fastify/helmet"
import rateLimit from "@fastify/rate-limit"

import { fastifyMultipart as multipart } from "@fastify/multipart"

import swagger from "@fastify/swagger"
import swaggerUi from "@fastify/swagger-ui"

import { loggerConfig } from "@/config/logger"

import { errorHandler } from "@/middlewares/errorHandler"

import { swaggerConfig, swaggerUiConfig } from "@/config/swagger"

import aiRoutes from "@/features/ai/routes"
import recipeRoutes from "@/features/recipes/routes"

export const buildApp = async (): Promise<FastifyInstance> => {
  const app = Fastify({
    logger: loggerConfig,
    disableRequestLogging: env.NODE_ENV === "production",
    requestIdHeader: "x-request-id",
    requestIdLogLabel: "requestId"
  })

  await app.register(helmet, {
    contentSecurityPolicy: false
  })

  await app.register(cors, {
    origin: env.NODE_ENV === "production" ? env.CORS_ORIGIN?.split(",") || [] : true
  })

  await app.register(rateLimit, {
    max: parseInt(String(env.API_RATE_LIMIT_MAX || "100"), 10),
    timeWindow: parseInt(String(env.API_RATE_LIMIT_WINDOW || "900000"), 10)
  })

  await app.register(multipart, {
    attachFieldsToBody: "keyValues",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onFile: async (part: any) => {
      part.value = {
        filename: part.filename,
        mimetype: part.mimetype,
        encoding: part.encoding,
        value: await part.toBuffer()
      }
    },
    limits: {
      fileSize: parseInt(String(env.UPLOAD_MAX_FILE_SIZE || "10485760"), 10)
    }
  })

  await app.register(swagger, swaggerConfig)
  await app.register(swaggerUi, swaggerUiConfig)

  app.setErrorHandler(errorHandler)

  await app.register(recipeRoutes, { prefix: "/recipes" })
  await app.register(aiRoutes, { prefix: "/ai" })

  return app
}
