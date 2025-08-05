import { beforeEach, describe, expect, it, vi } from "vitest"

import { RecipeController } from "./controller"

import { RecipeService } from "./service"

const mockReply = () => {
  const reply: any = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis()
  }
  return reply
}

vi.mock("@/utils/logger", () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn()
  }
}))

vi.mock("./service", () => ({
  RecipeService: vi.fn().mockImplementation(() => ({
    createRecipe: vi.fn(),
    getRecipeById: vi.fn(),
    getRecipes: vi.fn(),
    updateRecipe: vi.fn(),
    deleteRecipe: vi.fn()
  }))
}))

describe("RecipeController", () => {
  let controller: RecipeController
  let service: RecipeService

  beforeEach(() => {
    controller = new RecipeController()
    service = (controller as any).recipeService
  })

  it("createRecipe → 201", async () => {
    const reply = mockReply()
    const mockRecipe = { id: "1", title: "Test Recipe" }

    service.createRecipe = vi.fn().mockResolvedValue(mockRecipe)

    await controller.createRecipe({ body: mockRecipe } as any, reply)

    expect(reply.status).toHaveBeenCalledWith(201)
    expect(reply.send).toHaveBeenCalledWith({
      message: "Recipe created successfully",
      data: mockRecipe
    })
  })

  it("getRecipe → 200", async () => {
    const reply = mockReply()
    const mockRecipe = { id: "1", title: "Test" }

    service.getRecipeById = vi.fn().mockResolvedValue(mockRecipe)

    await controller.getRecipe({ params: { id: "1" } } as any, reply)

    expect(reply.send).toHaveBeenCalledWith({
      message: "Recipe retrieved successfully",
      data: mockRecipe
    })
  })

  it("getRecipe → 404", async () => {
    const reply = mockReply()
    service.getRecipeById = vi.fn().mockResolvedValue(null)

    await controller.getRecipe({ params: { id: "123456789" } } as any, reply)

    expect(reply.status).toHaveBeenCalledWith(404)
    expect(reply.send).toHaveBeenCalledWith({
      error: "Not Found",
      message: "Recipe not found"
    })
  })

  it("getRecipes → 200", async () => {
    const reply = mockReply()
    const recipes = [{ id: "1", title: "Test" }]
    service.getRecipes = vi.fn().mockResolvedValue({ recipes, total: 1 })

    await controller.getRecipes({ query: { page: 1, limit: 10 } } as any, reply)

    expect(reply.send).toHaveBeenCalledWith({
      message: "Recipes retrieved successfully",
      data: {
        recipes,
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1
        }
      }
    })
  })

  it("updateRecipe → 200", async () => {
    const reply = mockReply()
    const updated = { id: "1", title: "Updated" }

    service.updateRecipe = vi.fn().mockResolvedValue(updated)

    await controller.updateRecipe({ params: { id: "1" }, body: {} } as any, reply)

    expect(reply.send).toHaveBeenCalledWith({
      message: "Recipe updated successfully",
      data: updated
    })
  })

  it("updateRecipe → 404", async () => {
    const reply = mockReply()
    service.updateRecipe = vi.fn().mockResolvedValue(null)

    await controller.updateRecipe({ params: { id: "1" }, body: {} } as any, reply)

    expect(reply.status).toHaveBeenCalledWith(404)
    expect(reply.send).toHaveBeenCalledWith({
      error: "Not Found",
      message: "Recipe not found"
    })
  })

  it("deleteRecipe → 204", async () => {
    const reply = mockReply()
    service.deleteRecipe = vi.fn().mockResolvedValue(true)

    await controller.deleteRecipe({ params: { id: "1" } } as any, reply)

    expect(reply.status).toHaveBeenCalledWith(204)
    expect(reply.send).toHaveBeenCalled()
  })

  it("deleteRecipe → 404", async () => {
    const reply = mockReply()
    service.deleteRecipe = vi.fn().mockResolvedValue(false)

    await controller.deleteRecipe({ params: { id: "123456789" } } as any, reply)

    expect(reply.status).toHaveBeenCalledWith(404)
    expect(reply.send).toHaveBeenCalledWith({
      error: "Not Found",
      message: "Recipe not found"
    })
  })
})
