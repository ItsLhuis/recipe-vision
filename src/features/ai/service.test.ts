import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/config/ollama", () => {
  if (!globalThis.__mockGenerate) {
    globalThis.__mockGenerate = vi.fn()
  }
  return {
    ollamaClient: {
      generate: globalThis.__mockGenerate
    },
    ollamaConfig: {
      model: "test-model",
      analysisOptions: { temperature: 0.7 },
      suggestionOptions: { temperature: 0.8 }
    }
  }
})

vi.mock("@/utils/logger", () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn()
  }
}))

vi.mock("sharp", () => ({
  default: vi.fn().mockImplementation(() => ({
    resize: vi.fn().mockReturnThis(),
    jpeg: vi.fn().mockReturnThis(),
    toBuffer: vi.fn().mockResolvedValue(Buffer.from("test")),
    metadata: vi.fn().mockResolvedValue({
      format: "jpeg",
      width: 800,
      height: 600
    })
  }))
}))

import { AIService } from "./service"

describe("AIService", () => {
  let service: AIService
  let mockGenerate: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.clearAllMocks()
    service = new AIService()
    mockGenerate = globalThis.__mockGenerate
    mockGenerate.mockReset()
  })

  describe("processImage", () => {
    it("should process image successfully", async () => {
      const buffer = Buffer.from("test image")
      const result = await service.processImage(buffer)

      expect(result).toMatchObject({
        format: "jpeg",
        width: 800,
        height: 600,
        size: expect.any(Number)
      })
    })

    it("should throw error when image processing fails", async () => {
      const { default: sharp } = await import("sharp")
      vi.mocked(sharp).mockImplementation(() => {
        throw new Error("Processing failed")
      })

      const buffer = Buffer.from("test image")
      await expect(service.processImage(buffer)).rejects.toThrow("Failed to process image")
    })
  })

  describe("analyzeImage", () => {
    it("should analyze image successfully", async () => {
      const buffer = Buffer.from("test image")
      const mockResponse = {
        response: JSON.stringify({
          ingredients: ["tomato", "onion"],
          recipes: [
            {
              title: "Test Recipe",
              description: "A test recipe",
              estimatedTime: 30,
              difficulty: "easy",
              cuisine: "Italian",
              matchingIngredients: ["tomato"],
              confidence: 0.8
            }
          ],
          confidence: 0.8,
          tips: ["Cook slowly", "Add salt"]
        })
      }

      vi.spyOn(service, "processImage").mockResolvedValue({
        buffer: Buffer.from("test"),
        format: "jpeg",
        width: 800,
        height: 600,
        size: 4
      })

      mockGenerate.mockResolvedValueOnce(mockResponse)

      const result = await service.analyzeImage(buffer, {
        includeTips: true,
        maxSuggestions: 3
      })

      expect(result).toMatchObject({
        id: expect.any(String),
        detectedIngredients: ["tomato", "onion"],
        suggestedRecipes: expect.arrayContaining([
          expect.objectContaining({
            title: "Test Recipe",
            difficulty: "easy"
          })
        ]),
        cookingTips: ["Cook slowly", "Add salt"],
        confidence: 0.8,
        processingTime: expect.any(Number),
        createdAt: expect.any(String)
      })
    })

    it("should handle JSON parsing errors gracefully", async () => {
      const buffer = Buffer.from("test image")
      const mockResponse = {
        response: "Invalid JSON response"
      }

      mockGenerate.mockResolvedValueOnce(mockResponse)

      await expect(service.analyzeImage(buffer)).rejects.toThrow("Failed to analyze image")
    })
  })

  describe("suggestRecipes", () => {
    it("should suggest recipes successfully", async () => {
      const request = {
        ingredients: ["tomato", "onion"],
        cuisine: "Italian",
        maxSuggestions: 2
      }

      const mockResponse = {
        response: JSON.stringify({
          recipes: [
            {
              title: "Recipe 1",
              description: "First recipe",
              estimatedTime: 30,
              difficulty: "easy",
              cuisine: "Italian",
              matchingIngredients: ["tomato"],
              confidence: 0.8
            },
            {
              title: "Recipe 2",
              description: "Second recipe",
              estimatedTime: 45,
              difficulty: "medium",
              cuisine: "Italian",
              matchingIngredients: ["onion"],
              confidence: 0.7
            }
          ]
        })
      }

      mockGenerate.mockResolvedValueOnce(mockResponse)

      const result = await service.suggestRecipes(request)

      expect(result).toHaveLength(2)
      expect(result[0]).toMatchObject({
        title: "Recipe 1",
        difficulty: "easy",
        cuisine: "Italian"
      })
    })

    it("should limit suggestions to maxSuggestions", async () => {
      const request = {
        ingredients: ["tomato"],
        maxSuggestions: 1
      }

      const mockResponse = {
        response: JSON.stringify({
          recipes: [
            {
              title: "Recipe 1",
              description: "First",
              estimatedTime: 30,
              difficulty: "easy",
              cuisine: "Italian",
              matchingIngredients: [],
              confidence: 0.8
            },
            {
              title: "Recipe 2",
              description: "Second",
              estimatedTime: 30,
              difficulty: "easy",
              cuisine: "Italian",
              matchingIngredients: [],
              confidence: 0.7
            }
          ]
        })
      }

      mockGenerate.mockResolvedValueOnce(mockResponse)

      const result = await service.suggestRecipes(request)

      expect(result).toHaveLength(1)
      expect(result[0].title).toBe("Recipe 1")
    })

    it("should handle parsing errors gracefully", async () => {
      const request = {
        ingredients: ["tomato"],
        maxSuggestions: 3
      }

      const mockResponse = {
        response: "Invalid JSON"
      }

      mockGenerate.mockResolvedValueOnce(mockResponse)

      const result = await service.suggestRecipes(request)

      expect(result).toEqual([])
    })
  })

  describe("healthCheck", () => {
    it("should return true when AI service is healthy", async () => {
      const mockResponse = {
        response: JSON.stringify({ status: "ok" })
      }

      mockGenerate.mockResolvedValue(mockResponse)

      const result = await service.healthCheck()

      expect(result).toBe(true)
    })

    it("should return false when AI service is unhealthy", async () => {
      const mockResponse = {
        response: JSON.stringify({ status: "error" })
      }

      mockGenerate.mockResolvedValue(mockResponse)

      const result = await service.healthCheck()

      expect(result).toBe(false)
    })

    it("should return false when health check fails", async () => {
      mockGenerate.mockRejectedValue(new Error("Connection failed"))

      const result = await service.healthCheck()

      expect(result).toBe(false)
    })
  })
})
