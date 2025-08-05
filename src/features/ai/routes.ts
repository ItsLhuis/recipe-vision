import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify"

import { zodToJsonSchema } from "@/utils/schema"

import { AIController } from "./controller"

import {
  ImageAnalysisResponseSchema,
  RecipeSuggestionsResponseSchema,
  SuggestRecipesRequestSchema,
  type ValidatedAnalysisRequest,
  type ValidatedRecipeSuggestRequest
} from "./schemas"

export default async function aiRoutes(fastify: FastifyInstance) {
  const aiController = new AIController()

  fastify.post<{
    Body: ValidatedAnalysisRequest
  }>(
    "/analyze-image",
    {
      schema: {
        tags: ["AI"],
        summary: "Analyze food image",
        description: "Upload an image to detect ingredients and get recipe suggestions using AI",
        consumes: ["multipart/form-data"],
        response: {
          200: {
            description: "Image analyzed successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(ImageAnalysisResponseSchema)
            }
          },
          400: {
            description: "Bad Request",
            type: "object",
            properties: {
              error: { type: "string" },
              message: { type: "string" }
            }
          },
          500: {
            description: "Internal Server Error",
            type: "object",
            properties: {
              error: { type: "string" },
              message: { type: "string" }
            }
          }
        }
      },
      preHandler: async function (request, reply) {
        if (!request.isMultipart()) {
          reply.code(400).send({
            error: "Bad Request",
            message: "Request must be multipart/form-data"
          })
          return
        }
      }
    },
    async (request: FastifyRequest<{ Body: ValidatedAnalysisRequest }>, reply: FastifyReply) => {
      return aiController.analyzeImage(request, reply)
    }
  )

  fastify.post<{
    Body: ValidatedRecipeSuggestRequest
  }>(
    "/suggest-recipes",
    {
      schema: {
        tags: ["AI"],
        summary: "Get recipe suggestions",
        description: "Get AI-powered recipe suggestions based on a list of ingredients",
        body: zodToJsonSchema(SuggestRecipesRequestSchema),
        response: {
          200: {
            description: "Recipe suggestions generated successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(RecipeSuggestionsResponseSchema)
            }
          },
          400: {
            description: "Bad Request",
            type: "object",
            properties: {
              error: { type: "string" },
              message: { type: "string" }
            }
          },
          500: {
            description: "Internal Server Error",
            type: "object",
            properties: {
              error: { type: "string" },
              message: { type: "string" }
            }
          }
        }
      }
    },
    async (
      request: FastifyRequest<{ Body: ValidatedRecipeSuggestRequest }>,
      reply: FastifyReply
    ) => {
      return aiController.suggestRecipes(request, reply)
    }
  )

  fastify.get(
    "/health",
    {
      schema: {
        tags: ["AI"],
        summary: "AI service health check",
        description: "Check if the AI service is running and healthy",
        response: {
          200: {
            description: "AI service is healthy",
            type: "object",
            properties: {
              message: { type: "string" },
              timestamp: { type: "string" }
            }
          },
          503: {
            description: "Service Unavailable",
            type: "object",
            properties: {
              error: { type: "string" },
              message: { type: "string" }
            }
          }
        }
      }
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      return aiController.healthCheck(request, reply)
    }
  )
}
