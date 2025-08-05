import { Document, Schema, model } from "mongoose"

import {
  DifficultyLevel,
  type Ingredient,
  type Instruction,
  type NutritionalInfo,
  type Recipe
} from "./types"

const IngredientSchema = new Schema<Ingredient>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true },
  notes: { type: String }
})

const InstructionSchema = new Schema<Instruction>({
  stepNumber: { type: Number, required: true },
  description: { type: String, required: true },
  duration: { type: Number },
  temperature: { type: Number }
})

const NutritionalInfoSchema = new Schema<NutritionalInfo>({
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fat: { type: Number, required: true },
  fiber: { type: Number },
  sugar: { type: Number },
  sodium: { type: Number }
})

const RecipeSchema = new Schema<Recipe>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100, index: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    ingredients: {
      type: [IngredientSchema],
      required: true,
      validate: {
        validator: (arr: Ingredient[]) => arr.length > 0,
        message: "At least one ingredient is required"
      }
    },
    instructions: {
      type: [InstructionSchema],
      required: true,
      validate: {
        validator: (arr: Instruction[]) => arr.length > 0,
        message: "At least one instruction is required"
      }
    },
    cookingTime: { type: Number, required: true, min: 1 },
    prepTime: { type: Number, required: true, min: 1 },
    servings: { type: Number, required: true, min: 1 },
    difficulty: { type: String, enum: Object.values(DifficultyLevel), required: true, index: true },
    cuisine: { type: String, required: true, trim: true, index: true },
    tags: { type: [String], default: [] },
    nutritionalInfo: { type: NutritionalInfoSchema, required: false }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        ret.id = ret._id.toString()

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = ret as any
        delete r._id
        delete r.__v

        return ret
      }
    }
  }
)

RecipeSchema.index({ title: "text", description: "text", "ingredients.name": "text" })
RecipeSchema.index({ cuisine: 1, difficulty: 1 })
RecipeSchema.index({ tags: 1 })
RecipeSchema.index({ cookingTime: 1, prepTime: 1 })
RecipeSchema.index({ createdAt: -1 })

RecipeSchema.virtual("totalTime").get(function () {
  return this.cookingTime + this.prepTime
})

export type RecipeDocument = Recipe & Document & { id: string; totalTime: number }

export const RecipeModel = model<Recipe>("Recipe", RecipeSchema)
