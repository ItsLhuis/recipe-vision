import { z } from "zod"

export const AnalyzeImageRequestSchema = z.object({
  includeNutrition: z.boolean().optional(),
  includeTips: z.boolean().optional(),
  maxSuggestions: z.number().int().min(1).max(5).optional()
})

export const SuggestRecipesRequestSchema = z.object({
  ingredients: z
    .array(z.string().min(1))
    .min(1, "At least one ingredient required")
    .max(10, "Maximum 10 ingredients allowed"),
  cuisine: z.string().max(50).optional(),
  maxSuggestions: z.number().int().min(1).max(5).default(3)
})

export const ImageFileSchema = z.object({
  filename: z.string().min(1),
  mimetype: z
    .string()
    .refine(
      (mime) => ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(mime),
      "Invalid image format. Supported formats: JPEG, PNG, WebP"
    ),
  size: z.number().max(10485760, "Image too large (max 10MB)")
})

export const AnalyzeImageFormDataSchema = z.object({
  includeNutrition: z.boolean().default(true),
  includeTips: z.boolean().default(true),
  maxSuggestions: z.number().int().min(1).max(5).default(3)
})

export const SuggestedRecipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  estimatedTime: z.number(),
  difficulty: z.string(),
  cuisine: z.string(),
  matchingIngredients: z.array(z.string()),
  confidence: z.number()
})

export const ImageAnalysisResponseSchema = z.object({
  id: z.string(),
  detectedIngredients: z.array(z.string()),
  suggestedRecipes: z.array(SuggestedRecipeSchema),
  cookingTips: z.array(z.string()),
  confidence: z.number(),
  processingTime: z.number(),
  createdAt: z.string()
})

export const RecipeSuggestionsResponseSchema = z.array(SuggestedRecipeSchema)

export const validateAnalysisRequest = (data: unknown) => {
  return AnalyzeImageRequestSchema.safeParse(data)
}

export const validateAnalysisFormData = (data: unknown) => {
  return AnalyzeImageFormDataSchema.safeParse(data)
}

export const validateRecipeSuggestRequest = (data: unknown) => {
  return SuggestRecipesRequestSchema.safeParse(data)
}

export const validateImageFile = (file: { filename: string; mimetype: string; size: number }) => {
  return ImageFileSchema.safeParse(file)
}

export type ValidatedAnalysisRequest = z.infer<typeof AnalyzeImageRequestSchema>
export type ValidatedAnalysisFormData = z.infer<typeof AnalyzeImageFormDataSchema>
export type ValidatedRecipeSuggestRequest = z.infer<typeof SuggestRecipesRequestSchema>
export type ValidatedImageFile = z.infer<typeof ImageFileSchema>
export type SuggestedRecipe = z.infer<typeof SuggestedRecipeSchema>
export type ImageAnalysisResponse = z.infer<typeof ImageAnalysisResponseSchema>
export type RecipeSuggestionsResponse = z.infer<typeof RecipeSuggestionsResponseSchema>
