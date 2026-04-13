import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dataDirectory = path.join(__dirname, '..', 'data')

export async function loadSensorReadings() {
    const files = await fs.readdir(dataDirectory)
    const jsonFiles = files.filter(file => file.endsWith('.json'))

    const collections = await Promise.all(
        jsonFiles.map(async file => {
            const content = await fs.readFile(path.join(dataDirectory, file), 'utf-8')
            const parsed = JSON.parse(content)
            return parsed.readings ?? []
        })
    )

    return collections.flat()
}