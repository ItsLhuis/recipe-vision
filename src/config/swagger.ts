import { env } from "@/config/env"

import type { FastifyDynamicSwaggerOptions } from "@fastify/swagger"

import type { FastifySwaggerUiOptions } from "@fastify/swagger-ui"

export const swaggerConfig: FastifyDynamicSwaggerOptions = {
  openapi: {
    openapi: "3.0.0",
    info: {
      title: "RecipeVision API",
      description: "Intelligent API for culinary recipe management with visual analysis using AI",
      version: "1.0.0"
    },
    tags: [
      {
        name: "Recipes",
        description: "Recipe management endpoints"
      },
      {
        name: "AI",
        description: "AI-powered image and recipe analysis"
      }
    ]
  }
}

export const swaggerUiConfig: FastifySwaggerUiOptions = {
  routePrefix: env.SWAGGER_ROUTE_PREFIX || "/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: true,
    displayRequestDuration: true
  },
  staticCSP: true,
  transformStaticCSP: (header) => header
}
