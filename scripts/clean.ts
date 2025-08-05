import fs from "fs"
import path from "path"

const deleteRecursive = (targetPath: string) => {
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true })
    console.log(`Deleted: ${targetPath}`)
  }
}

deleteRecursive("dist")
deleteRecursive("coverage")
deleteRecursive(path.join("node_modules", ".cache"))
