import { logger } from "@/utils/logger"

import type { FilterQuery } from "mongoose"

import type { CreateRecipeInput, RecipeQuery, UpdateRecipeInput } from "./schemas"

import { RecipeModel } from "./model"

import type { Recipe } from "./types"

type RecipeFilter = FilterQuery<Recipe>

export class RecipeService {
  async createRecipe(recipeData: CreateRecipeInput): Promise<Recipe> {
    try {
      const recipe = new RecipeModel({
        ...recipeData,
        instructions: recipeData.instructions.sort((a, b) => a.stepNumber - b.stepNumber)
      })

      const savedRecipe = await recipe.save()
      logger.info(`Recipe created: ${savedRecipe.id}`)

      return savedRecipe.toJSON() as Recipe
    } catch (error) {
      logger.error("Error creating recipe:", error)
      throw new Error("Failed to create recipe")
    }
  }

  async getRecipeById(id: string): Promise<Recipe | null> {
    try {
      const recipe = await RecipeModel.findById(id)
      return recipe ? (recipe.toJSON() as Recipe) : null
    } catch (error) {
      logger.error(`Error fetching recipe ${id}:`, error)
      throw new Error("Failed to fetch recipe")
    }
  }

  async getRecipes(query: RecipeQuery): Promise<{ recipes: Recipe[]; total: number }> {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        cuisine,
        difficulty,
        tags,
        maxCookingTime,
        minServings,
        maxServings
      } = query

      const filter: RecipeFilter = {}

      if (search) {
        filter.$text = { $search: search }
      }

      if (cuisine) {
        filter.cuisine = { $regex: cuisine, $options: "i" }
      }

      if (difficulty) {
        filter.difficulty = difficulty
      }

      if (tags && tags.length > 0) {
        filter.tags = { $in: tags }
      }

      if (maxCookingTime) {
        filter.cookingTime = { $lte: maxCookingTime }
      }

      if (minServings || maxServings) {
        filter.servings = {}
        if (minServings) filter.servings.$gte = minServings
        if (maxServings) filter.servings.$lte = maxServings
      }

      const skip = (page - 1) * limit

      const [recipes, total] = await Promise.all([
        RecipeModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
        RecipeModel.countDocuments(filter)
      ])

      return {
        recipes: recipes.map((recipe) => recipe.toJSON() as Recipe),
        total
      }
    } catch (error) {
      logger.error("Error fetching recipes:", error)
      throw new Error("Failed to fetch recipes")
    }
  }

  async updateRecipe(id: string, updateData: UpdateRecipeInput): Promise<Recipe | null> {
    try {
      if (updateData.instructions) {
        updateData.instructions = updateData.instructions.sort(
          (a, b) => a.stepNumber - b.stepNumber
        )
      }

      const recipe = await RecipeModel.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      )

      if (recipe) {
        logger.info(`Recipe updated: ${id}`)
        return recipe.toJSON() as Recipe
      }

      return null
    } catch (error) {
      logger.error(`Error updating recipe ${id}:`, error)
      throw new Error("Failed to update recipe")
    }
  }

  async deleteRecipe(id: string): Promise<boolean> {
    try {
      const result = await RecipeModel.deleteOne({ _id: id })

      if (result.deletedCount > 0) {
        logger.info(`Recipe deleted: ${id}`)
        return true
      }

      return false
    } catch (error) {
      logger.error(`Error deleting recipe ${id}:`, error)
      throw new Error("Failed to delete recipe")
    }
  }
}
