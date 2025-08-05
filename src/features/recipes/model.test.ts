import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { MongoMemoryServer } from "mongodb-memory-server"
import mongoose from "mongoose"

import { RecipeModel } from "./model"

import { DifficultyLevel } from "./types"

let mongo: MongoMemoryServer

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  const uri = mongo.getUri()
  await mongoose.connect(uri)
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.connection.close()
  await mongo.stop()
})

beforeEach(async () => {
  const db = mongoose.connection.db
  if (!db) {
    throw new Error("MongoDB connection is not established yet")
  }

  const collections = await db.collections()
  for (const collection of collections) {
    await collection.deleteMany({})
  }
})

describe("RecipeModel", () => {
  it("should create and save a valid recipe", async () => {
    const recipe = new RecipeModel({
      title: "Test Recipe",
      description: "This is a test recipe.",
      ingredients: [
        { name: "Flour", quantity: 200, unit: "g" },
        { name: "Water", quantity: 100, unit: "ml" }
      ],
      instructions: [{ stepNumber: 1, description: "Mix ingredients." }],
      cookingTime: 30,
      prepTime: 10,
      servings: 2,
      difficulty: DifficultyLevel.EASY,
      cuisine: "Italian",
      tags: ["test", "bread"],
      nutritionalInfo: {
        calories: 300,
        protein: 10,
        carbs: 50,
        fat: 5
      }
    })

    const saved = await recipe.save()

    expect(saved._id).toBeDefined()
    expect(saved.title).toBe("Test Recipe")
  })

  it("should fail validation when ingredients are empty", async () => {
    const recipe = new RecipeModel({
      title: "Invalid Recipe",
      description: "No ingredients",
      ingredients: [],
      instructions: [{ stepNumber: 1, description: "Do something" }],
      cookingTime: 10,
      prepTime: 5,
      servings: 1,
      difficulty: DifficultyLevel.EASY,
      cuisine: "Unknown"
    })

    await expect(recipe.save()).rejects.toThrow(/At least one ingredient/)
  })

  it("should return correct JSON output", async () => {
    const recipe = new RecipeModel({
      title: "JSON Test",
      description: "Testing toJSON transform",
      ingredients: [{ name: "Test", quantity: 1, unit: "g" }],
      instructions: [{ stepNumber: 1, description: "Test" }],
      cookingTime: 5,
      prepTime: 5,
      servings: 1,
      difficulty: DifficultyLevel.EASY,
      cuisine: "Test"
    })

    const saved = await recipe.save()
    const json = saved.toJSON()

    expect(json.id).toBeDefined()
    expect(json._id).toBeUndefined()
    expect(json.__v).toBeUndefined()
  })
})
