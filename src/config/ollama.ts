import { env } from "@/config/env"

import { Ollama } from "ollama"

export const ollamaClient = new Ollama({
  host: env.OLLAMA_BASE_URL
})

export const ollamaConfig = {
  model: env.OLLAMA_MODEL,
  timeout: env.OLLAMA_TIMEOUT,
  analysisOptions: {
    temperature: 0.2,
    num_predict: 600
  },
  suggestionOptions: {
    temperature: 0.4,
    num_predict: 1000
  }
} as const

export const checkOllamaHealth = async (): Promise<boolean> => {
  try {
    await ollamaClient.list()
    return true
  } catch {
    return false
  }
}
