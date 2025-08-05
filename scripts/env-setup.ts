import fs from "fs"
import path from "path"

const envPath = path.resolve(".env")
const examplePath = path.resolve(".env.example")

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath)
    console.log(".env created from .env.example")
  } else {
    console.error(".env.example is missing. Cannot create .env file.")
    process.exit(1)
  }
} else {
  console.log(".env already exists")
}
