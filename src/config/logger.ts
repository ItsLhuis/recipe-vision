import { env } from "@/config/env"

import pino, { type LoggerOptions } from "pino"

const isDevelopment = env.NODE_ENV === "development"

export const loggerConfig: LoggerOptions = {
  level: env.LOG_LEVEL || "info",
  ...(isDevelopment && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname"
      }
    }
  }),
  ...(!isDevelopment && {
    formatters: {
      level: (label) => ({ level: label })
    },
    timestamp: pino.stdTimeFunctions.isoTime
  })
}
