import fs from "fs"
import path from "path"

const envPath = path.resolve(".env")

if (!fs.existsSync(envPath)) {
  console.error(".env file missing. Run: yarn env:setup")
  process.exit(1)
}
