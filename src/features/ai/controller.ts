import { logger } from "@/utils/logger"

import type { FastifyReply, FastifyRequest } from "fastify"

import {
  ValidatedAnalysisRequest,
  ValidatedRecipeSuggestRequest,
  validateAnalysisRequest,
  validateImageFile,
  validateRecipeSuggestRequest
} from "./schemas"

import { AIService } from "./service"

export class AIController {
  private aiService: AIService

  constructor() {
    this.aiService = new AIService()
  }

  async analyzeImage(
    request: FastifyRequest<{ Body: ValidatedAnalysisRequest }>,
    reply: FastifyReply
  ) {
    try {
      const body = request.body as {
        image: {
          filename: string
          mimetype: string
          encoding: string
          value: Buffer
        }
        includeNutrition?: boolean
        includeTips?: boolean
        maxSuggestions?: number
      }
      const data = body.image

      if (!data || typeof data !== "object" || !data.filename || !data.mimetype || !data.value) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "No image file uploaded"
        })
      }

      const fileValidation = validateImageFile({
        filename: data.filename,
        mimetype: data.mimetype,
        size: data.value.length
      })

      if (!fileValidation.success) {
        return reply.status(400).send({
          error: "Bad Request",
          message: fileValidation.error.issues[0]?.message || "Invalid file"
        })
      }

      const buffer = data.value

      const bodyValidation = validateAnalysisRequest(body || {})
      if (!bodyValidation.success) {
        return reply.status(400).send({
          error: "Bad Request",
          message: bodyValidation.error.issues[0]?.message || "Invalid request"
        })
      }

      const {
        includeNutrition = false,
        includeTips = false,
        maxSuggestions = 3,
        ...rest
      } = bodyValidation.data
      const result = await this.aiService.analyzeImage(buffer, {
        ...rest,
        includeNutrition,
        includeTips,
        maxSuggestions
      })

      return reply.send({
        message: "Image analyzed successfully",
        data: result
      })
    } catch (error) {
      logger.error("Error in analyzeImage controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to analyze image"
      })
    }
  }

  async suggestRecipes(
    request: FastifyRequest<{ Body: ValidatedRecipeSuggestRequest }>,
    reply: FastifyReply
  ) {
    try {
      const validation = validateRecipeSuggestRequest(request.body)
      if (!validation.success) {
        return reply.status(400).send({
          error: "Bad Request",
          message: validation.error.issues[0]?.message || "Invalid request"
        })
      }

      const suggestions = await this.aiService.suggestRecipes(validation.data)

      return reply.send({
        message: "Recipe suggestions generated successfully",
        data: suggestions
      })
    } catch (error) {
      logger.error("Error in suggestRecipes controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to suggest recipes"
      })
    }
  }

  async healthCheck(_request: FastifyRequest, reply: FastifyReply) {
    try {
      const ok = await this.aiService.healthCheck()

      if (!ok) {
        throw new Error("AIService check failed")
      }

      return reply.send({
        message: "AI service is healthy",
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      logger.error("Error in AI health check:", error)
      return reply.status(503).send({
        error: "Service Unavailable",
        message: "AI service is not healthy"
      })
    }
  }
}
