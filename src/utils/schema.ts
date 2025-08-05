import { z, type ZodType } from "zod"

export function zodToJsonSchema(zodSchema: ZodType) {
  return z.toJSONSchema(zodSchema, { target: "draft-7" })
}
