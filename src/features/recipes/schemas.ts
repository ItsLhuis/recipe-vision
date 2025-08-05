import { z } from "zod"

export const DifficultyEnum = z.enum(["easy", "medium", "hard"])

export const IngredientSchema = z.object({
  name: z.string().min(1, "Ingredient name is required"),
  quantity: z.number().positive("Quantity must be positive"),
  unit: z.string().min(1, "Unit is required"),
  notes: z.string().optional()
})

export const InstructionSchema = z.object({
  stepNumber: z.number().int().positive("Step number must be positive"),
  description: z.string().min(10, "Instruction must be at least 10 characters"),
  duration: z.number().int().positive().optional(),
  temperature: z.number().int().positive().optional()
})

export const NutritionalInfoSchema = z.object({
  calories: z.number().nonnegative("Calories must be non-negative"),
  protein: z.number().nonnegative("Protein must be non-negative"),
  carbs: z.number().nonnegative("Carbs must be non-negative"),
  fat: z.number().nonnegative("Fat must be non-negative"),
  fiber: z.number().nonnegative().optional(),
  sugar: z.number().nonnegative().optional(),
  sodium: z.number().nonnegative().optional()
})

export const CreateRecipeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title too long"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description too long"),
  ingredients: z.array(IngredientSchema).min(1, "At least one ingredient is required"),
  instructions: z.array(InstructionSchema).min(1, "At least one instruction is required"),
  cookingTime: z.number().int().positive("Cooking time must be positive"),
  prepTime: z.number().int().positive("Prep time must be positive"),
  servings: z.number().int().positive("Servings must be positive"),
  difficulty: DifficultyEnum,
  cuisine: z.string().min(2, "Cuisine must be at least 2 characters"),
  tags: z.array(z.string()).max(10, "Maximum 10 tags allowed"),
  nutritionalInfo: NutritionalInfoSchema.optional()
})

export const UpdateRecipeSchema = CreateRecipeSchema.partial()

export const RecipeParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid recipe ID format")
})

export const RecipeQuerySchema = z.object({
  page: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().positive())
    .default(1),
  limit: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().positive().max(50))
    .default(10),
  search: z.string().optional(),
  cuisine: z.string().optional(),
  difficulty: DifficultyEnum.optional(),
  tags: z
    .string()
    .transform((val) => val.split(","))
    .pipe(z.array(z.string()))
    .optional(),
  maxCookingTime: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().positive())
    .optional(),
  minServings: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().positive())
    .optional(),
  maxServings: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().positive())
    .optional()
})

export const RecipeResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  ingredients: z.array(IngredientSchema),
  instructions: z.array(InstructionSchema),
  cookingTime: z.number(),
  prepTime: z.number(),
  servings: z.number(),
  difficulty: DifficultyEnum,
  cuisine: z.string(),
  tags: z.array(z.string()),
  nutritionalInfo: NutritionalInfoSchema.optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime()
})

export const RecipeListResponseSchema = z.object({
  recipes: z.array(RecipeResponseSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  })
})

export const AIAnalysisResponseSchema = z.object({
  detectedIngredients: z.array(z.string()),
  suggestedRecipes: z.array(z.string()),
  nutritionalEstimate: NutritionalInfoSchema.partial().optional(),
  cookingTips: z.array(z.string()),
  confidence: z.number().min(0).max(1)
})

export type CreateRecipeInput = z.infer<typeof CreateRecipeSchema>
export type UpdateRecipeInput = z.infer<typeof UpdateRecipeSchema>
export type RecipeParams = z.infer<typeof RecipeParamsSchema>
export type RecipeQuery = z.infer<typeof RecipeQuerySchema>
export type RecipeResponse = z.infer<typeof RecipeResponseSchema>
export type RecipeListResponse = z.infer<typeof RecipeListResponseSchema>
export type AIAnalysisResponse = z.infer<typeof AIAnalysisResponseSchema>
