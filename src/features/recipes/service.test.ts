import { beforeEach, describe, expect, it, vi } from "vitest"

import { RecipeService } from "./service"

const mockSave = vi.fn()
const mockFindById = vi.fn()
const mockFind = vi.fn()
const mockCountDocuments = vi.fn()
const mockFindByIdAndUpdate = vi.fn()
const mockDeleteOne = vi.fn()

vi.mock("@/utils/logger", () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn()
  }
}))

vi.mock("./model", () => ({
  RecipeModel: vi.fn().mockImplementation(() => ({
    save: mockSave,
    toJSON: vi.fn().mockReturnThis()
  }))
}))

import { RecipeModel } from "./model"

describe("RecipeService", () => {
  let service: RecipeService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new RecipeService()

    RecipeModel.findById = mockFindById
    RecipeModel.find = mockFind
    RecipeModel.countDocuments = mockCountDocuments
    RecipeModel.findByIdAndUpdate = mockFindByIdAndUpdate
    RecipeModel.deleteOne = mockDeleteOne
  })

  it("createRecipe → should create and return the recipe", async () => {
    const recipeData = {
      title: "Test Recipe",
      instructions: [
        { stepNumber: 2, description: "Step 2" },
        { stepNumber: 1, description: "Step 1" }
      ]
    }

    mockSave.mockResolvedValue({
      id: "1",
      toJSON: () => ({
        id: "1",
        ...recipeData,
        instructions: recipeData.instructions.sort((a, b) => a.stepNumber - b.stepNumber)
      })
    })

    const result = await service.createRecipe(recipeData as any)
    expect(mockSave).toHaveBeenCalled()
    expect(result.id).toBe("1")
    expect(result.instructions[0].stepNumber).toBe(1)
  })

  it("getRecipeById → should return existing recipe", async () => {
    mockFindById.mockResolvedValue({
      toJSON: () => ({ id: "1", title: "Recipe 1" })
    })

    const result = await service.getRecipeById("1")
    expect(mockFindById).toHaveBeenCalledWith("1")
    expect(result).toMatchObject({ id: "1" })
  })

  it("getRecipeById → should return null if recipe does not exist", async () => {
    mockFindById.mockResolvedValue(null)

    const result = await service.getRecipeById("123")
    expect(result).toBeNull()
  })

  it("getRecipes → should return recipes with pagination", async () => {
    const recipesMock = [
      {
        toJSON: () => ({ id: "1", title: "Recipe 1" })
      }
    ]

    mockFind.mockReturnValue({
      sort: () => ({
        skip: () => ({
          limit: () => ({
            exec: () => Promise.resolve(recipesMock)
          })
        })
      })
    } as any)

    mockCountDocuments.mockResolvedValue(1)

    const result = await service.getRecipes({ page: 1, limit: 10 })
    expect(result.total).toBe(1)
    expect(result.recipes.length).toBe(1)
    expect(result.recipes[0].id).toBe("1")
  })

  it("updateRecipe → should update and return the recipe", async () => {
    mockFindByIdAndUpdate.mockResolvedValue({
      toJSON: () => ({ id: "1", title: "Updated" })
    })

    const result = await service.updateRecipe("1", {
      title: "Updated",
      instructions: [{ stepNumber: 2 }, { stepNumber: 1 }]
    } as any)
    expect(mockFindByIdAndUpdate).toHaveBeenCalled()
    expect(result?.id).toBe("1")
    expect(result?.title).toBe("Updated")
  })

  it("updateRecipe → should return null if recipe not found", async () => {
    mockFindByIdAndUpdate.mockResolvedValue(null)

    const result = await service.updateRecipe("123", {} as any)
    expect(result).toBeNull()
  })

  it("deleteRecipe → should return true if deleted", async () => {
    mockDeleteOne.mockResolvedValue({ deletedCount: 1 })

    const result = await service.deleteRecipe("1")
    expect(mockDeleteOne).toHaveBeenCalled()
    expect(result).toBe(true)
  })

  it("deleteRecipe → should return false if not deleted", async () => {
    mockDeleteOne.mockResolvedValue({ deletedCount: 0 })

    const result = await service.deleteRecipe("123")
    expect(result).toBe(false)
  })
})
