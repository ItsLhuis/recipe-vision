import type { NutritionalInfo } from "@/features/recipes/types"

export type AIAnalysisResult = {
  id: string
  detectedIngredients: string[]
  suggestedRecipes: RecipeSuggestion[]
  cookingTips: string[]
  confidence: number
  processingTime: number
  createdAt: string
}

export type RecipeSuggestion = {
  title: string
  description: string
  estimatedTime: number
  difficulty: string
  cuisine: string
  matchingIngredients: string[]
  confidence: number
}

export type AnalyzeImageRequest = {
  includeNutrition?: boolean
  includeTips?: boolean
  maxSuggestions?: number
}

export type SuggestRecipesRequest = {
  ingredients: string[]
  cuisine?: string | undefined
  maxSuggestions?: number
}

export type AnalyzeImageResponse = {
  success: boolean
  data: AIAnalysisResult
  message?: string
}

export type SuggestRecipesResponse = {
  success: boolean
  data: RecipeSuggestion[]
  message?: string
}

export type RawAIAnalysisResponse = {
  ingredients?: string[]
  recipes?: RecipeSuggestion[]
  nutrition?: Partial<NutritionalInfo>
  tips?: string[]
  confidence?: number
}

export type ProcessedImage = {
  buffer: Buffer
  format: string
  width: number
  height: number
  size: number
}

export type OllamaRequest = {
  model: string
  prompt: string
  images?: string[]
  options?: {
    temperature?: number
    num_predict?: number
  }
}
