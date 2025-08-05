import { logger } from "@/utils/logger"

import type { FastifyReply, FastifyRequest } from "fastify"

import { RecipeService } from "./service"

import { CreateRecipeInput, RecipeParams, RecipeQuery, UpdateRecipeInput } from "./schemas"

export class RecipeController {
  private recipeService: RecipeService

  constructor() {
    this.recipeService = new RecipeService()
  }

  async createRecipe(request: FastifyRequest & { body: CreateRecipeInput }, reply: FastifyReply) {
    try {
      const recipe = await this.recipeService.createRecipe(request.body)

      return reply.status(201).send({
        message: "Recipe created successfully",
        data: recipe
      })
    } catch (error) {
      logger.error("Error in createRecipe controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to create recipe"
      })
    }
  }

  async getRecipe(request: FastifyRequest<{ Params: RecipeParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params
      const recipe = await this.recipeService.getRecipeById(id)

      if (!recipe) {
        return reply.status(404).send({
          error: "Not Found",
          message: "Recipe not found"
        })
      }

      return reply.send({
        message: "Recipe retrieved successfully",
        data: recipe
      })
    } catch (error) {
      logger.error("Error in getRecipe controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to retrieve recipe"
      })
    }
  }

  async getRecipes(request: FastifyRequest<{ Querystring: RecipeQuery }>, reply: FastifyReply) {
    try {
      const { recipes, total } = await this.recipeService.getRecipes(request.query)

      const { page = 1, limit = 10 } = request.query
      const totalPages = Math.ceil(total / limit)

      return reply.send({
        message: "Recipes retrieved successfully",
        data: {
          recipes,
          pagination: {
            page,
            limit,
            total,
            totalPages
          }
        }
      })
    } catch (error) {
      logger.error("Error in getRecipes controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to retrieve recipes"
      })
    }
  }

  async updateRecipe(
    request: FastifyRequest & {
      body: UpdateRecipeInput
      params: RecipeParams
    },
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params
      const recipe = await this.recipeService.updateRecipe(id, request.body)

      if (!recipe) {
        return reply.status(404).send({
          error: "Not Found",
          message: "Recipe not found"
        })
      }

      return reply.send({
        message: "Recipe updated successfully",
        data: recipe
      })
    } catch (error) {
      logger.error("Error in updateRecipe controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to update recipe"
      })
    }
  }

  async deleteRecipe(request: FastifyRequest & { params: RecipeParams }, reply: FastifyReply) {
    try {
      const { id } = request.params
      const deleted = await this.recipeService.deleteRecipe(id)

      if (!deleted) {
        return reply.status(404).send({
          error: "Not Found",
          message: "Recipe not found"
        })
      }

      return reply.status(204).send()
    } catch (error) {
      logger.error("Error in deleteRecipe controller:", error)
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to delete recipe"
      })
    }
  }
}
