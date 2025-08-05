import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify"

import { zodToJsonSchema } from "@/utils/schema"

import { RecipeController } from "./controller"

import {
  CreateRecipeSchema,
  RecipeListResponseSchema,
  RecipeParamsSchema,
  RecipeQuerySchema,
  RecipeResponseSchema,
  UpdateRecipeSchema,
  type CreateRecipeInput,
  type RecipeParams,
  type RecipeQuery,
  type UpdateRecipeInput
} from "./schemas"

export default async function recipeRoutes(fastify: FastifyInstance) {
  const recipeController = new RecipeController()

  fastify.post<{
    Body: CreateRecipeInput
  }>(
    "/",
    {
      schema: {
        tags: ["Recipes"],
        summary: "Create a new recipe",
        description:
          "Create a new recipe with ingredients, instructions, and nutritional information",
        body: zodToJsonSchema(CreateRecipeSchema),
        response: {
          201: {
            description: "Recipe created successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(RecipeResponseSchema)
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
    async (request: FastifyRequest<{ Body: CreateRecipeInput }>, reply: FastifyReply) => {
      return recipeController.createRecipe(request, reply)
    }
  )

  fastify.get<{
    Querystring: RecipeQuery
  }>(
    "/",
    {
      schema: {
        tags: ["Recipes"],
        summary: "Get all recipes",
        description: "Retrieve all recipes with pagination, search, and filtering options",
        querystring: zodToJsonSchema(RecipeQuerySchema),
        response: {
          200: {
            description: "Recipes retrieved successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(RecipeListResponseSchema)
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
    async (request: FastifyRequest<{ Querystring: RecipeQuery }>, reply: FastifyReply) => {
      return recipeController.getRecipes(request, reply)
    }
  )

  fastify.get<{
    Params: RecipeParams
  }>(
    "/:id",
    {
      schema: {
        tags: ["Recipes"],
        summary: "Get recipe by ID",
        description: "Retrieve a specific recipe by its ID",
        params: zodToJsonSchema(RecipeParamsSchema),
        response: {
          200: {
            description: "Recipe retrieved successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(RecipeResponseSchema)
            }
          },
          404: {
            description: "Recipe not found",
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
    async (request: FastifyRequest<{ Params: RecipeParams }>, reply: FastifyReply) => {
      return recipeController.getRecipe(request, reply)
    }
  )

  fastify.put<{
    Body: UpdateRecipeInput
    Params: RecipeParams
  }>(
    "/:id",
    {
      schema: {
        tags: ["Recipes"],
        summary: "Update recipe",
        description: "Update an existing recipe by ID",
        params: zodToJsonSchema(RecipeParamsSchema),
        body: zodToJsonSchema(UpdateRecipeSchema),
        response: {
          200: {
            description: "Recipe updated successfully",
            type: "object",
            properties: {
              message: { type: "string" },
              data: zodToJsonSchema(RecipeResponseSchema)
            }
          },
          404: {
            description: "Recipe not found",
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
      request: FastifyRequest<{ Body: UpdateRecipeInput; Params: RecipeParams }>,
      reply: FastifyReply
    ) => {
      return recipeController.updateRecipe(request, reply)
    }
  )

  fastify.delete<{
    Params: RecipeParams
  }>(
    "/:id",
    {
      schema: {
        tags: ["Recipes"],
        summary: "Delete recipe",
        description: "Delete a recipe by ID",
        params: zodToJsonSchema(RecipeParamsSchema),
        response: {
          204: {
            description: "Recipe deleted successfully"
          },
          404: {
            description: "Recipe not found",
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
    async (request: FastifyRequest<{ Params: RecipeParams }>, reply: FastifyReply) => {
      return recipeController.deleteRecipe(request, reply)
    }
  )
}
