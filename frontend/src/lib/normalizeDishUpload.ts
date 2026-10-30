const OUTPUT_WIDTH = 1200
const OUTPUT_HEIGHT = 900
const ANALYSIS_MAX_SIZE = 1200

interface Bounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('IMAGE_DECODE_FAILED'))
    }
    image.src = url
  })
}

function canvasToWebp(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob)
      else reject(new Error('IMAGE_ENCODE_FAILED'))
    }, 'image/webp', 0.9)
  })
}

function findAlphaBounds(data: Uint8ClampedArray, width: number, height: number) {
  let transparentPixels = 0
  let visiblePixels = 0
  const bounds: Bounds = { minX: width, minY: height, maxX: -1, maxY: -1 }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha < 245) transparentPixels += 1
      if (alpha <= 16) continue
      visiblePixels += 1
      bounds.minX = Math.min(bounds.minX, x)
      bounds.minY = Math.min(bounds.minY, y)
      bounds.maxX = Math.max(bounds.maxX, x)
      bounds.maxY = Math.max(bounds.maxY, y)
    }
  }

  return {
    bounds,
    hasUsefulTransparency: transparentPixels / (width * height) > 0.005 && visiblePixels > 0,
  }
}

/** Chuẩn hoá mọi ảnh món thành WebP 4:3; ảnh tách nền giữ alpha và có cùng vùng an toàn. */
export async function normalizeDishUpload(file: File): Promise<File> {
  const image = await loadImage(file)
  const analysisScale = Math.min(1, ANALYSIS_MAX_SIZE / Math.max(image.naturalWidth, image.naturalHeight))
  const analysisWidth = Math.max(1, Math.round(image.naturalWidth * analysisScale))
  const analysisHeight = Math.max(1, Math.round(image.naturalHeight * analysisScale))
  const analysisCanvas = document.createElement('canvas')
  analysisCanvas.width = analysisWidth
  analysisCanvas.height = analysisHeight
  const analysisContext = analysisCanvas.getContext('2d', { willReadFrequently: true })
  if (!analysisContext) throw new Error('CANVAS_UNAVAILABLE')

  analysisContext.drawImage(image, 0, 0, analysisWidth, analysisHeight)
  const pixels = analysisContext.getImageData(0, 0, analysisWidth, analysisHeight).data
  const { bounds, hasUsefulTransparency } = findAlphaBounds(pixels, analysisWidth, analysisHeight)
  const output = document.createElement('canvas')
  output.width = OUTPUT_WIDTH
  output.height = OUTPUT_HEIGHT
  const context = output.getContext('2d')
  if (!context) throw new Error('CANVAS_UNAVAILABLE')
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'

  if (hasUsefulTransparency) {
    const sourceX = bounds.minX / analysisScale
    const sourceY = bounds.minY / analysisScale
    const sourceWidth = (bounds.maxX - bounds.minX + 1) / analysisScale
    const sourceHeight = (bounds.maxY - bounds.minY + 1) / analysisScale
    const scale = Math.min((OUTPUT_WIDTH * 0.84) / sourceWidth, (OUTPUT_HEIGHT * 0.8) / sourceHeight)
    const targetWidth = sourceWidth * scale
    const targetHeight = sourceHeight * scale
    const targetX = (OUTPUT_WIDTH - targetWidth) / 2
    const targetY = (OUTPUT_HEIGHT - targetHeight) / 2 - OUTPUT_HEIGHT * 0.015
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      targetX,
      targetY,
      targetWidth,
      targetHeight,
    )
  } else {
    const scale = Math.max(OUTPUT_WIDTH / image.naturalWidth, OUTPUT_HEIGHT / image.naturalHeight)
    const targetWidth = image.naturalWidth * scale
    const targetHeight = image.naturalHeight * scale
    context.drawImage(
      image,
      (OUTPUT_WIDTH - targetWidth) / 2,
      (OUTPUT_HEIGHT - targetHeight) / 2,
      targetWidth,
      targetHeight,
    )
  }

  const blob = await canvasToWebp(output)
  const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-') || 'dish'
  return new File([blob], `${baseName}.webp`, { type: 'image/webp', lastModified: Date.now() })
}
