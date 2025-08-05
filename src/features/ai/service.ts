import { logger } from "@/utils/logger"

import { ollamaClient, ollamaConfig } from "@/config/ollama"

import { v4 as uuid } from "uuid"

import sharp from "sharp"

import type {
  AIAnalysisResult,
  AnalyzeImageRequest,
  ProcessedImage,
  RawAIAnalysisResponse,
  RecipeSuggestion,
  SuggestRecipesRequest
} from "./types"

export class AIService {
  async processImage(buffer: Buffer): Promise<ProcessedImage> {
    try {
      const processed = await sharp(buffer)
        .resize(800, 600, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer()

      const metadata = await sharp(buffer).metadata()

      return {
        buffer: processed,
        format: metadata.format || "jpeg",
        width: metadata.width || 0,
        height: metadata.height || 0,
        size: processed.length
      }
    } catch (error) {
      logger.error("Error processing image:", error)
      throw new Error("Failed to process image")
    }
  }

  async analyzeImage(
    imageBuffer: Buffer,
    options: AnalyzeImageRequest = {}
  ): Promise<AIAnalysisResult> {
    try {
      const startTime = Date.now()

      const processedImage = await this.processImage(imageBuffer)
      const base64Image = processedImage.buffer.toString("base64")

      const prompt = this.createAnalysisPrompt(options)

      const response = await ollamaClient.generate({
        model: ollamaConfig.model,
        prompt,
        images: [base64Image],
        options: ollamaConfig.analysisOptions,
        stream: false
      })

      const analysisResult = this.parseAnalysisResponse(response.response)

      const processingTime = Date.now() - startTime

      return {
        id: uuid(),
        detectedIngredients: analysisResult.ingredients || [],
        suggestedRecipes: analysisResult.recipes || [],
        cookingTips: options.includeTips ? analysisResult.tips || [] : [],
        confidence: analysisResult.confidence || 0.7,
        processingTime,
        createdAt: new Date().toISOString()
      }
    } catch (error) {
      logger.error("Error analyzing image:", error)
      throw new Error("Failed to analyze image")
    }
  }

  async suggestRecipes(request: SuggestRecipesRequest): Promise<RecipeSuggestion[]> {
    try {
      const prompt = this.createRecipeSuggestionPrompt(request)

      const response = await ollamaClient.generate({
        model: ollamaConfig.model,
        prompt,
        options: ollamaConfig.suggestionOptions,
        stream: false
      })

      const suggestions = this.parseRecipeSuggestions(response.response)

      return suggestions.slice(0, request.maxSuggestions || 3)
    } catch (error) {
      logger.error("Error suggesting recipes:", error)
      throw new Error("Failed to suggest recipes")
    }
  }

  private createAnalysisPrompt(options: AnalyzeImageRequest): string {
    const maxRecipes = options.maxSuggestions || 3

    let prompt = `
          You are a culinary AI assistant. Analyze the provided food image and return a strictly valid JSON in the following schema:

          {
            "ingredients": [ "string", ... ],
            "recipes": [
              {
                "title": "string",
                "description": "string",
                "estimatedTime": number, // in minutes
                "difficulty": "easy" | "medium" | "hard",
                "cuisine": "string",
                "matchingIngredients": [ "string", ... ],
                "confidence": number // between 0 and 1
              }
            ],
            "confidence": number // global confidence score between 0 and 1
            ${
              options.includeNutrition
                ? `,
            "nutrition": {
              "calories": number,
              "protein": number,
              "carbs": number,
              "fat": number
            }`
                : ""
            }
            ${
              options.includeTips
                ? `,
            "tips": [ "string", ... ]`
                : ""
            }
          }

          Instructions:
          - Focus only on ingredients clearly visible in the image.
          - Suggest exactly ${maxRecipes} realistic recipes that could be made using those ingredients.
          - Use clean, precise, and production-ready JSON. No extra text, explanations, or markdown formatting.
          - Confidence values must be floating numbers between 0.0 and 1.0.
          - Ensure **all** property names and strings are enclosed in double quotes ("), as required by strict JSON.
          - Do not return JavaScript-like objects. Strict JSON only.
          - Return a single, complete JSON object.
          - Do not truncate the response under any circumstance.
          - Always close all brackets and quotes properly.

          Return only the JSON object.`

    return prompt.trim()
  }

  private createRecipeSuggestionPrompt(request: SuggestRecipesRequest): string {
    const max = request.maxSuggestions || 3

    let prompt = `
          You are a recipe generation expert. Based on the following available ingredients, generate ${max} creative and realistic recipes.

          Ingredients: [${request.ingredients.map((i) => `"${i}"`).join(", ")}]
          ${request.cuisine ? `Preferred cuisine: ${request.cuisine}` : ""}

          Output a valid JSON object in this format:

          {
            "recipes": [
              {
                "title": "string",
                "description": "string",
                "estimatedTime": number, // in minutes
                "difficulty": "easy" | "medium" | "hard",
                "cuisine": "string",
                "matchingIngredients": [ "string", ... ],
                "confidence": number // between 0 and 1
              }
            ]
          }

          Guidelines:
          - Do not include any ingredient not present in the input list.
          - Keep titles and descriptions brief and professional.
          - Respond with **only** the JSON. No markdown or extra text.
          - Ensure the JSON is syntactically correct.
          - Ensure **all** property names and strings are enclosed in double quotes ("), as required by strict JSON.
          - Do not return JavaScript-like objects. Strict JSON only.
          - Return a single, complete JSON object.
          - Do not truncate the response under any circumstance.
          - Always close all brackets and quotes properly.`

    return prompt.trim()
  }

  private parseAnalysisResponse(response: string): RawAIAnalysisResponse {
    try {
      const cleanResponse = response
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()
      return JSON.parse(cleanResponse)
    } catch (error) {
      logger.warn("Failed to parse AI response as JSON, using fallback:", error)
      return {
        ingredients: this.extractIngredients(response),
        recipes: [],
        confidence: 0.5,
        tips: []
      }
    }
  }

  private parseRecipeSuggestions(response: string): RecipeSuggestion[] {
    try {
      const cleanResponse = response
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()
      const parsed = JSON.parse(cleanResponse)
      return parsed.recipes || []
    } catch (error) {
      logger.warn("Failed to parse recipe suggestions:", error)
      return []
    }
  }

  private extractIngredients(text: string): string[] {
    const ingredientWords = [
      "tomato",
      "onion",
      "garlic",
      "chicken",
      "beef",
      "fish",
      "rice",
      "pasta",
      "cheese",
      "egg",
      "milk",
      "bread",
      "potato",
      "carrot",
      "pepper",
      "mushroom"
    ]

    const found = ingredientWords.filter((ingredient) => text.toLowerCase().includes(ingredient))

    return found.length > 0 ? found : ["unknown"]
  }

  async healthCheck(): Promise<boolean> {
    try {
      const prompt = 'Respond only with: { "status": "ok" }'

      const response = await ollamaClient.generate({
        model: ollamaConfig.model,
        prompt,
        options: { ...ollamaConfig.suggestionOptions, num_predict: 10 },
        stream: false
      })

      const clean = response.response
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()

      const parsed = JSON.parse(clean)

      return parsed.status === "ok"
    } catch (error) {
      logger.error("AIService health check failed:", error)
      return false
    }
  }
}
