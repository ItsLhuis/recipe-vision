export type Recipe = {
  id: string
  title: string
  description: string
  ingredients: Ingredient[]
  instructions: Instruction[]
  cookingTime: number
  prepTime: number
  servings: number
  difficulty: DifficultyLevel
  cuisine: string
  tags: string[]
  nutritionalInfo?: NutritionalInfo
  authorId: string
  createdAt: Date
  updatedAt: Date
}

export type Ingredient = {
  name: string
  quantity: number
  unit: string
  notes?: string
}

export type Instruction = {
  stepNumber: number
  description: string
  duration?: number
  temperature?: number
}

export type NutritionalInfo = {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber?: number
  sugar?: number
  sodium?: number
}

/* eslint-disable no-unused-vars */
export enum DifficultyLevel {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard"
}
/* eslint-enable no-unused-vars */

export type CreateRecipeRequest = {
  title: string
  description: string
  ingredients: Ingredient[]
  instructions: Instruction[]
  cookingTime: number
  prepTime: number
  servings: number
  difficulty: DifficultyLevel
  cuisine: string
  tags: string[]
  nutritionalInfo?: NutritionalInfo
}

export type UpdateRecipeRequest = Partial<CreateRecipeRequest> & {
  id: string
}

export type RecipeQuery = {
  page?: number
  limit?: number
  search?: string
  cuisine?: string
  difficulty?: DifficultyLevel
  tags?: string[]
  maxCookingTime?: number
  minServings?: number
  maxServings?: number
}
