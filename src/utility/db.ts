import DatabaseConstructor, {Database} from "better-sqlite3"
import path from "node:path"
import fs from "node:fs"
import dotenv from "dotenv"
dotenv.config({debug: false, quiet: true})

fs.mkdirSync(path.dirname(process.env.DB_PATH ?? "./data/map.db"), { recursive: true })
const db: Database = new DatabaseConstructor(process.env.DB_PATH ?? "./data/map.db")
export default db