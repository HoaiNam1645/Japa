'use client'

import { useState } from 'react'
import Image from 'next/image'

interface ImagePlacement {
  scale: number
  x: number
  y: number
}

const placementCache = new Map<string, ImagePlacement>()
const DEFAULT_PLACEMENT: ImagePlacement = { scale: 1, x: 0, y: 0 }

function colorDistance(a: number[], b: number[]) {
  return Math.sqrt(
    (a[0] - b[0]) ** 2 +
    (a[1] - b[1]) ** 2 +
    (a[2] - b[2]) ** 2,
  )
}

function getPlacement(img: HTMLImageElement): ImagePlacement {
  const cached = placementCache.get(img.currentSrc)
  if (cached) return cached

  const maxSampleSize = 240
  const ratio = Math.min(1, maxSampleSize / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * ratio))
  const height = Math.max(1, Math.round(img.naturalHeight * ratio))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return DEFAULT_PLACEMENT

  try {
    context.drawImage(img, 0, 0, width, height)
    const pixels = context.getImageData(0, 0, width, height).data
    const corners = [
      [pixels[0], pixels[1], pixels[2], pixels[3]],
      Array.from(pixels.slice((width - 1) * 4, (width - 1) * 4 + 4)),
      Array.from(pixels.slice((height - 1) * width * 4, (height - 1) * width * 4 + 4)),
      Array.from(pixels.slice((width * height - 1) * 4, width * height * 4)),
    ]
    const background = [0, 1, 2].map(channel =>
      corners.reduce((sum, corner) => sum + corner[channel], 0) / corners.length,
    )
    const transparentBackground = corners.every(corner => corner[3] < 24)
    const uniformBackground = corners.every(corner => colorDistance(corner, background) < 42)

    // Only trim transparent or nearly uniform studio backgrounds. Normal photos keep their full frame.
    if (!transparentBackground && !uniformBackground) {
      placementCache.set(img.currentSrc, DEFAULT_PLACEMENT)
      return DEFAULT_PLACEMENT
    }

    let minX = width
    let minY = height
    let maxX = -1
    let maxY = -1

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const offset = (y * width + x) * 4
        const alpha = pixels[offset + 3]
        const foreground = transparentBackground
          ? alpha > 24
          : alpha > 24 && colorDistance(
              [pixels[offset], pixels[offset + 1], pixels[offset + 2]],
              background,
            ) > 34
        if (!foreground) continue
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      }
    }

    if (maxX < minX || maxY < minY) return DEFAULT_PLACEMENT

    const contentWidth = (maxX - minX + 1) / width
    const contentHeight = (maxY - minY + 1) / height
    const contentCenterX = (minX + maxX + 1) / 2 / width
    const contentCenterY = (minY + maxY + 1) / 2 / height
    // Fill the shared 16:10 frame consistently while retaining a small safety
    // margin for tall dishes. PDF cutouts often contain substantial empty space.
    const scale = Math.min(1.95, Math.max(1.08, Math.min(0.96 / contentWidth, 0.9 / contentHeight)))
    const placement = {
      scale,
      x: -scale * (contentCenterX - 0.5) * 100,
      y: -scale * (contentCenterY - 0.5) * 100,
    }
    placementCache.set(img.currentSrc, placement)
    return placement
  } catch {
    return DEFAULT_PLACEMENT
  }
}

export default function NormalizedDishImage({
  src,
  alt,
  sizes,
  className = '',
  normalize = true,
  scaleMultiplier = 1,
}: {
  src: string
  alt: string
  sizes: string
  className?: string
  normalize?: boolean
  scaleMultiplier?: number
}) {
  const [placement, setPlacement] = useState<ImagePlacement>(() => placementCache.get(src) ?? DEFAULT_PLACEMENT)

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onLoad={event => {
        if (!normalize) return
        const next = getPlacement(event.currentTarget)
        placementCache.set(src, next)
        setPlacement(next)
      }}
      style={normalize ? {
        transform: `translate(${placement.x}%, ${placement.y}%) scale(${placement.scale * scaleMultiplier})`,
        transformOrigin: 'center',
      } : undefined}
    />
  )
}
