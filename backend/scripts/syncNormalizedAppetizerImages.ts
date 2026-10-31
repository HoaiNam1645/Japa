import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const appetizer = (name: string) => `/dishes/japa-pdf/normalized/appetizers/${name}.webp`

const images: Record<string, string> = {
  'japa-pdf-khai-vi-1-1': appetizer('menu-3_10-v2'),
  'japa-pdf-khai-vi-3-3': appetizer('menu-3_6-v2'),
  'japa-pdf-khai-vi-4-4': appetizer('menu-3_5-v2'),
  'japa-pdf-khai-vi-5-5': appetizer('menu-3_7-v2'),
  'japa-pdf-khai-vi-8-8': appetizer('menu-3_17-v2'),
  'japa-pdf-khai-vi-5-muc-chien-mam': appetizer('menu-3_16-v2'),
}

async function main() {
  const category = await prisma.category.findUnique({
    where: { slug: 'japa-pdf-khai-vi' },
    select: { id: true },
  })
  if (!category) throw new Error('Category not found: japa-pdf-khai-vi')

  const results = await prisma.$transaction(
    Object.entries(images).map(([slug, imageUrl]) => prisma.dish.updateMany({
      where: { slug, categoryId: category.id },
      data: { imageUrl },
    })),
  )

  const missing = Object.keys(images).filter((_, index) => results[index].count !== 1)
  if (missing.length > 0) {
    throw new Error(`Expected one dish per slug, missing: ${missing.join(', ')}`)
  }

  console.log(`Updated ${Object.keys(images).length} appetizer image paths`)
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
