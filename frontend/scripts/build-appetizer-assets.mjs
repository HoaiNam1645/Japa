import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import sharp from 'sharp'

const execFileAsync = promisify(execFile)

const pdfPath = process.argv[2]
const outputDir = process.argv[3]
  ?? path.resolve('public/dishes/japa-pdf/normalized/appetizers')
const contactSheetPath = process.argv[4]
  ?? path.resolve('../.codex-preview/appetizers-normalized.webp')

if (!pdfPath) {
  throw new Error('Usage: node scripts/build-appetizer-assets.mjs <menu.pdf> [output-dir] [contact-sheet]')
}

const CANVAS_WIDTH = 1600
const CANVAS_HEIGHT = 1000

// pdfimages numbers files from zero when extraction starts at page 3.
const APPETIZERS = [
  {
    sourceIndex: 8, output: 'menu-3_5-v2.webp', label: 'Canh Miso',
    targetArea: 0.4, maxWidth: 0.9, maxHeight: 0.88, baseline: 0.91,
  },
  {
    sourceIndex: 10, output: 'menu-3_6-v2.webp', label: 'Dau nanh Nhat luoc',
    targetArea: 0.4, maxWidth: 0.88, maxHeight: 0.88, baseline: 0.91,
  },
  {
    sourceIndex: 12, output: 'menu-3_7-v2.webp', label: 'Banh xep Nhat', rotate: -16,
    stretchX: 1.12, targetArea: 0.42, maxWidth: 0.92, maxHeight: 0.9, baseline: 0.94,
  },
  {
    sourceIndex: 18, output: 'menu-3_10-v2.webp', label: 'Canh ga ran',
    targetArea: 0.38, maxWidth: 0.93, maxHeight: 0.86, baseline: 0.9,
  },
  {
    sourceIndex: 30, output: 'menu-3_16-v2.webp', label: 'Muc chien mam',
    targetArea: 0.4, maxWidth: 0.9, maxHeight: 0.88, baseline: 0.91,
  },
  {
    sourceIndex: 32, output: 'menu-3_17-v2.webp', label: 'Rong bien trung ca chuon',
    targetArea: 0.38, maxWidth: 0.88, maxHeight: 0.89, baseline: 0.92,
  },
]

function extractedName(prefix, index) {
  return `${prefix}-${String(index).padStart(3, '0')}.png`
}

async function alphaMetrics(image) {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  let left = info.width
  let top = info.height
  let right = -1
  let bottom = -1
  let weightedArea = 0

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = data[(y * info.width + x) * 4 + 3]
      weightedArea += alpha / 255
      if (alpha <= 12) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  }

  if (right < left || bottom < top || weightedArea === 0) {
    throw new Error('No visible dish pixels found')
  }

  return {
    left,
    top,
    right,
    bottom,
    width: right - left + 1,
    height: bottom - top + 1,
    weightedArea,
  }
}

async function normalizeDish(image, destination, placement) {
  const metrics = await alphaMetrics(image)
  const metadata = await sharp(image).metadata()
  const padding = Math.max(4, Math.round(Math.min(metrics.width, metrics.height) * 0.025))
  const crop = {
    left: Math.max(0, metrics.left - padding),
    top: Math.max(0, metrics.top - padding),
    width: 0,
    height: 0,
  }
  crop.width = Math.min(metadata.width - crop.left, metrics.width + padding * 2)
  crop.height = Math.min(metadata.height - crop.top, metrics.height + padding * 2)

  // Match perceived size by visible alpha area, then apply hard safety caps.
  const areaScale = Math.sqrt(
    CANVAS_WIDTH * CANVAS_HEIGHT * placement.targetArea / metrics.weightedArea,
  )
  const scale = Math.min(
    areaScale,
    CANVAS_WIDTH * placement.maxWidth / metrics.width,
    CANVAS_HEIGHT * placement.maxHeight / metrics.height,
  )
  const targetWidth = Math.max(1, Math.round(crop.width * scale))
  const targetHeight = Math.max(1, Math.round(crop.height * scale))
  const resized = await sharp(image)
    .extract(crop)
    .resize(targetWidth, targetHeight, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 94, alphaQuality: 100, effort: 6 })
    .toBuffer({ resolveWithObject: true })

  const contentCenterX = (metrics.left + metrics.right + 1) / 2
  const contentBottom = metrics.bottom + 1
  let left = Math.round(CANVAS_WIDTH / 2 - (contentCenterX - crop.left) * scale)
  let top = Math.round(CANVAS_HEIGHT * placement.baseline - (contentBottom - crop.top) * scale)
  left = Math.min(Math.max(left, 0), CANVAS_WIDTH - resized.info.width)
  top = Math.min(Math.max(top, 0), CANVAS_HEIGHT - resized.info.height)

  await sharp({
    create: {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized.data, left, top }])
    .webp({ quality: 94, alphaQuality: 100, effort: 6 })
    .toFile(destination)

  return {
    widthPercent: metrics.width * scale / CANVAS_WIDTH * 100,
    heightPercent: metrics.height * scale / CANVAS_HEIGHT * 100,
    areaPercent: metrics.weightedArea * scale ** 2 / (CANVAS_WIDTH * CANVAS_HEIGHT) * 100,
  }
}

async function buildContactSheet(outputFiles) {
  const cellWidth = 560
  const cellHeight = 400
  const columns = 3
  const rows = Math.ceil(outputFiles.length / columns)
  const composites = []

  for (const [index, item] of outputFiles.entries()) {
    const image = await sharp(item.file)
      .resize(520, 325, { fit: 'contain' })
      .png()
      .toBuffer({ resolveWithObject: true })
    const cellLeft = (index % columns) * cellWidth
    const cellTop = Math.floor(index / columns) * cellHeight
    composites.push({
      input: image.data,
      left: cellLeft + Math.round((cellWidth - image.info.width) / 2),
      top: cellTop + 48,
    })
    composites.push({
      input: Buffer.from(`<svg width="${cellWidth}" height="48"><text x="18" y="32" fill="#f4dfbd" font-family="sans-serif" font-size="24">${item.label}</text></svg>`),
      left: cellLeft,
      top: cellTop,
    })
  }

  await fs.mkdir(path.dirname(contactSheetPath), { recursive: true })
  await sharp({
    create: {
      width: cellWidth * columns,
      height: cellHeight * rows,
      channels: 4,
      background: '#24110c',
    },
  })
    .composite(composites)
    .webp({ quality: 90, effort: 6 })
    .toFile(contactSheetPath)
}

const temporaryDir = await fs.mkdtemp(path.join(os.tmpdir(), 'japa-appetizers-'))
const prefix = path.join(temporaryDir, 'page-3')

try {
  await fs.mkdir(outputDir, { recursive: true })
  await execFileAsync('pdfimages', ['-f', '3', '-l', '3', '-png', path.resolve(pdfPath), prefix])

  const outputFiles = []
  for (const item of APPETIZERS) {
    const color = extractedName(prefix, item.sourceIndex)
    const alpha = extractedName(prefix, item.sourceIndex + 1)
    let transparent = await sharp(color).joinChannel(alpha).png().toBuffer()
    if (item.rotate) {
      transparent = await sharp(transparent)
        .rotate(item.rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    }
    if (item.stretchX) {
      const metadata = await sharp(transparent).metadata()
      transparent = await sharp(transparent)
        .resize(Math.round(metadata.width * item.stretchX), metadata.height, { fit: 'fill' })
        .png()
        .toBuffer()
    }
    const destination = path.join(outputDir, item.output)
    const result = await normalizeDish(transparent, destination, item)
    outputFiles.push({ ...item, file: destination })
    console.log(
      `${item.output}: ${result.widthPercent.toFixed(1)}% x ${result.heightPercent.toFixed(1)}%, `
      + `${result.areaPercent.toFixed(1)}% visible area`,
    )
  }

  await buildContactSheet(outputFiles)
  console.log(`Wrote ${outputFiles.length} appetizer assets to ${outputDir}`)
  console.log(`Wrote contact sheet to ${contactSheetPath}`)
} finally {
  await fs.rm(temporaryDir, { recursive: true, force: true })
}
