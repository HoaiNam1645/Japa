import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const [sourceDir, outputDir] = process.argv.slice(2)
if (!sourceDir || !outputDir) {
  throw new Error('Usage: node scripts/normalize-dish-assets.mjs <source-dir> <output-dir>')
}

const CANVAS_WIDTH = 1600
const CANVAS_HEIGHT = 1000
const MAX_DISH_WIDTH = 1504
// Cánh gà rán is the visual reference: about 94% width and 80% height.
const MAX_DISH_HEIGHT = 804

function colorDistance(r, g, b, background) {
  return Math.sqrt(
    (r - background.r) ** 2 +
    (g - background.g) ** 2 +
    (b - background.b) ** 2,
  )
}

async function getBounds(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const corners = [
    0,
    (info.width - 1) * 3,
    (info.height - 1) * info.width * 3,
    (info.width * info.height - 1) * 3,
  ]
  const background = corners.reduce((sum, offset) => ({
    r: sum.r + data[offset] / corners.length,
    g: sum.g + data[offset + 1] / corners.length,
    b: sum.b + data[offset + 2] / corners.length,
  }), { r: 0, g: 0, b: 0 })

  let left = info.width
  let top = info.height
  let right = -1
  let bottom = -1
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const offset = (y * info.width + x) * 3
      if (colorDistance(data[offset], data[offset + 1], data[offset + 2], background) < 30) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  }

  if (right < left || bottom < top) throw new Error(`No visible dish found in ${file}`)
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

await fs.mkdir(outputDir, { recursive: true })
const files = (await fs.readdir(sourceDir)).filter(file => file.endsWith('.webp')).sort()

for (const [index, file] of files.entries()) {
  const source = path.join(sourceDir, file)
  const destination = path.join(outputDir, file)
  let bounds
  try {
    bounds = await getBounds(source)
  } catch (error) {
    console.warn(`${index + 1}/${files.length} ${file}: skipped (${error.message})`)
    continue
  }
  const cropPadding = Math.max(2, Math.round(Math.min(bounds.width, bounds.height) * 0.012))
  const metadata = await sharp(source).metadata()
  const crop = {
    left: Math.max(0, bounds.left - cropPadding),
    top: Math.max(0, bounds.top - cropPadding),
    width: Math.min(metadata.width - Math.max(0, bounds.left - cropPadding), bounds.width + cropPadding * 2),
    height: Math.min(metadata.height - Math.max(0, bounds.top - cropPadding), bounds.height + cropPadding * 2),
  }

  const resized = await sharp(source)
    .extract(crop)
    .resize(MAX_DISH_WIDTH, MAX_DISH_HEIGHT, {
      fit: 'inside',
      withoutEnlargement: false,
      kernel: sharp.kernel.lanczos3,
    })
    .toBuffer({ resolveWithObject: true })
  const left = Math.round((CANVAS_WIDTH - resized.info.width) / 2)
  const top = Math.round((CANVAS_HEIGHT - resized.info.height) / 2)

  await sharp({
    create: {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      channels: 3,
      background: '#000000',
    },
  })
    .composite([{ input: resized.data, left, top }])
    .webp({ quality: 92, effort: 6, smartSubsample: true })
    .toFile(destination)

  const widthPercent = (resized.info.width / CANVAS_WIDTH * 100).toFixed(1)
  const heightPercent = (resized.info.height / CANVAS_HEIGHT * 100).toFixed(1)
  console.log(`${index + 1}/${files.length} ${file}: ${widthPercent}% x ${heightPercent}% centered`)
}
