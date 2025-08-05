import { beforeEach, describe, expect, it, vi } from "vitest"

import { AIController } from "./controller"

import { AIService } from "./service"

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
  AIService: vi.fn().mockImplementation(() => ({
    analyzeImage: vi.fn(),
    suggestRecipes: vi.fn(),
    healthCheck: vi.fn()
  }))
}))

describe("AIController", () => {
  let controller: AIController
  let service: AIService

  beforeEach(() => {
    controller = new AIController()
    service = (controller as any).aiService
  })

  describe("analyzeImage", () => {
    it("should analyze image successfully → 200", async () => {
      const reply = mockReply()
      const mockAnalysis = {
        id: "test-id",
        detectedIngredients: ["tomato", "onion"],
        suggestedRecipes: [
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
        cookingTips: ["Cook slowly"],
        confidence: 0.8,
        processingTime: 1000,
        createdAt: "2024-01-01T00:00:00.000Z"
      }

      const request = {
        body: {
          image: {
            filename: "test.jpg",
            mimetype: "image/jpeg",
            encoding: "7bit",
            value: Buffer.from("test image")
          },
          includeTips: true,
          maxSuggestions: 3
        }
      } as any

      service.analyzeImage = vi.fn().mockResolvedValue(mockAnalysis)

      await controller.analyzeImage(request, reply)

      expect(reply.send).toHaveBeenCalledWith({
        message: "Image analyzed successfully",
        data: mockAnalysis
      })
    })

    it("should return 400 when no file uploaded", async () => {
      const reply = mockReply()
      const request = {
        body: {}
      } as any

      await controller.analyzeImage(request, reply)

      expect(reply.status).toHaveBeenCalledWith(400)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Bad Request",
        message: "No image file uploaded"
      })
    })

    it("should return 400 when file validation fails", async () => {
      const reply = mockReply()
      const invalidFile = {
        filename: "",
        mimetype: "text/plain",
        encoding: "7bit",
        value: Buffer.from("test")
      }

      const request = {
        body: {
          image: invalidFile
        }
      } as any

      await controller.analyzeImage(request, reply)

      expect(reply.status).toHaveBeenCalledWith(400)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Bad Request",
        message: expect.any(String)
      })
    })

    it("should return 500 when service fails", async () => {
      const reply = mockReply()
      const request = {
        body: {
          image: {
            filename: "test.jpg",
            mimetype: "image/jpeg",
            encoding: "7bit",
            value: Buffer.from("test image")
          }
        }
      } as any

      service.analyzeImage = vi.fn().mockRejectedValue(new Error("Service error"))

      await controller.analyzeImage(request, reply)

      expect(reply.status).toHaveBeenCalledWith(500)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Internal Server Error",
        message: "Failed to analyze image"
      })
    })
  })

  describe("suggestRecipes", () => {
    it("should suggest recipes successfully → 200", async () => {
      const reply = mockReply()
      const mockSuggestions = [
        {
          title: "Recipe 1",
          description: "First recipe",
          estimatedTime: 30,
          difficulty: "easy",
          cuisine: "Italian",
          matchingIngredients: ["tomato"],
          confidence: 0.8
        }
      ]

      const request = {
        body: {
          ingredients: ["tomato", "onion"],
          cuisine: "Italian",
          maxSuggestions: 3
        }
      } as any

      service.suggestRecipes = vi.fn().mockResolvedValue(mockSuggestions)

      await controller.suggestRecipes(request, reply)

      expect(reply.send).toHaveBeenCalledWith({
        message: "Recipe suggestions generated successfully",
        data: mockSuggestions
      })
    })

    it("should return 400 when validation fails", async () => {
      const reply = mockReply()
      const request = {
        body: {
          ingredients: [],
          maxSuggestions: 3
        }
      } as any

      await controller.suggestRecipes(request, reply)

      expect(reply.status).toHaveBeenCalledWith(400)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Bad Request",
        message: expect.stringContaining("At least one ingredient required")
      })
    })

    it("should return 500 when service fails", async () => {
      const reply = mockReply()
      const request = {
        body: {
          ingredients: ["tomato"],
          maxSuggestions: 3
        }
      } as any

      service.suggestRecipes = vi.fn().mockRejectedValue(new Error("Service error"))

      await controller.suggestRecipes(request, reply)

      expect(reply.status).toHaveBeenCalledWith(500)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Internal Server Error",
        message: "Failed to suggest recipes"
      })
    })
  })

  describe("healthCheck", () => {
    it("should return healthy status → 200", async () => {
      const reply = mockReply()
      const request = {} as any

      service.healthCheck = vi.fn().mockResolvedValue(true)

      await controller.healthCheck(request, reply)

      expect(reply.send).toHaveBeenCalledWith({
        message: "AI service is healthy",
        timestamp: expect.any(String)
      })
    })

    it("should return 503 when service is unhealthy", async () => {
      const reply = mockReply()
      const request = {} as any

      service.healthCheck = vi.fn().mockResolvedValue(false)

      await controller.healthCheck(request, reply)

      expect(reply.status).toHaveBeenCalledWith(503)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service Unavailable",
        message: "AI service is not healthy"
      })
    })

    it("should return 503 when health check throws error", async () => {
      const reply = mockReply()
      const request = {} as any

      service.healthCheck = vi.fn().mockRejectedValue(new Error("Health check failed"))

      await controller.healthCheck(request, reply)

      expect(reply.status).toHaveBeenCalledWith(503)
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service Unavailable",
        message: "AI service is not healthy"
      })
    })
  })
})
