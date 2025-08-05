import { env } from "@/config/env"

import { logger } from "@/utils/logger"

import { type FastifyError, type FastifyReply, type FastifyRequest } from "fastify"

import { ZodError } from "zod"

export type ApiError = Error & {
  statusCode?: number
  code?: string
}

export const errorHandler = (
  error: FastifyError | ApiError | ZodError,
  request: FastifyRequest,
  reply: FastifyReply
) => {
  logger.error(
    {
      error: {
        message: error.message,
        stack: error.stack,
        code: "code" in error ? error.code : undefined
      },
      request: {
        method: request.method,
        url: request.url,
        headers: request.headers
      }
    },
    "Request error"
  )

  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: "Validation Error",
      message: "Invalid request data",
      details: error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
        code: err.code
      }))
    })
  }

  if ("statusCode" in error && error.statusCode) {
    return reply.status(error.statusCode).send({
      error: error.name || "Error",
      message: error.message,
      ...(env.NODE_ENV === "development" && { stack: error.stack })
    })
  }

  if (error.name === "MongoError" || error.name === "MongooseError") {
    return reply.status(500).send({
      error: "Database Error",
      message: "An error occurred while processing your request",
      ...(env.NODE_ENV === "development" && { details: error.message })
    })
  }

  return reply.status(500).send({
    error: "Internal Server Error",
    message: "An unexpected error occurred",
    ...(env.NODE_ENV === "development" && {
      details: error.message,
      stack: error.stack
    })
  })
}
