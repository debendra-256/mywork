import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const dirs = [
  path.join(__dirname, '../public/certificate'),
  path.join(__dirname, '../certificate'),
  path.join(__dirname, '../../certificate'),
]

function cleanSvg(content) {
  // Remove all <text> elements
  let cleaned = content.replace(/<text[\s\S]*?<\/text>/g, '')
  // Remove stylized signature flourish comments and paths
  cleaned = cleaned.replace(/<!--\s*Stylized signature flourish[\s\S]*?-->/gi, '')
  cleaned = cleaned.replace(/<path[^>]*opacity=["']0\.85?["'][^>]*\/?>/gi, '')
  cleaned = cleaned.replace(/<path[^>]*opacity=["']0\.8["'][^>]*\/?>/gi, '')
  // Specifically remove signature flourish paths:
  cleaned = cleaned.replace(/<path\s+d=["']M-[0-9]+,-[0-9]+[\s\S]*?fill=["']none["'][^>]*\/?>/gi, '')
  return cleaned
}

dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) return
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'))
  files.forEach((f) => {
    const full = path.join(dir, f)
    const raw = fs.readFileSync(full, 'utf-8')
    const cleaned = cleanSvg(raw)
    fs.writeFileSync(full, cleaned, 'utf-8')
  })
  console.log(`Cleaned ${files.length} SVGs in ${dir}`)
})
