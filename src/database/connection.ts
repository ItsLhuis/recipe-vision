import { env } from "@/config/env"

import { logger } from "@/utils/logger"

import mongoose from "mongoose"

export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = env.MONGODB_URI

    if (!mongoUri) {
      throw new Error("MONGODB_URI environment variable is not set")
    }

    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    })

    logger.info("Connected to MongoDB")

    mongoose.connection.on("error", (error) => {
      logger.error("MongoDB connection error:", error)
    })

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected")
    })

    mongoose.connection.on("reconnected", () => {
      logger.info("MongoDB reconnected")
    })
  } catch (error) {
    logger.error("Failed to connect to MongoDB:", error)
    throw error
  }
}

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connection.close()
    logger.info("Disconnected from MongoDB")
  } catch (error) {
    logger.error("Error disconnecting from MongoDB:", error)
    throw error
  }
}
