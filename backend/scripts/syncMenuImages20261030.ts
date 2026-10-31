import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const latest = (name: string) => `/dishes/japa-pdf/latest/${name}.webp`
const appetizer = (name: string) => `/dishes/japa-pdf/normalized/appetizers/${name}.webp`

// The 29 Oct Canva PDF is the source of truth. A null value intentionally
// removes a legacy image when the new menu presents that item as text only.
const images: Record<string, string | null> = {
  'japa-pdf-khai-vi-1-1': appetizer('menu-3_10-v2'),
  'japa-pdf-khai-vi-2-2': null,
  'japa-pdf-khai-vi-3-3': appetizer('menu-3_6-v2'),
  'japa-pdf-khai-vi-4-4': appetizer('menu-3_5-v2'),
  'japa-pdf-khai-vi-5-5': appetizer('menu-3_7-v2'),
  'japa-pdf-khai-vi-6-6': null,
  'japa-pdf-khai-vi-7-7': null,
  'japa-pdf-khai-vi-8-8': appetizer('menu-3_17-v2'),
  'japa-pdf-khai-vi-9-9': null,
  'japa-pdf-khai-vi-10-10': null,
  'japa-pdf-khai-vi-11a-11': null,
  'japa-pdf-khai-vi-11b-12': null,
  'japa-pdf-khai-vi-5-muc-chien-mam': appetizer('menu-3_16-v2'),
  'japa-pdf-khai-vi-10-kim-chi': null,

  'japa-pdf-sashimi-12-1': latest('menu-4_6'),
  'japa-pdf-sashimi-13-2': latest('menu-5_10'),
  'japa-pdf-sashimi-14-3': latest('menu-4_11'),
  'japa-pdf-sashimi-15-4': latest('menu-5_9'),
  'japa-pdf-sashimi-16-5': latest('menu-5_6'),
  'japa-pdf-sashimi-18-6': latest('menu-5_4'),
  'japa-pdf-sashimi-19-7': latest('menu-4_10'),
  'sashimi-bung-ca-hoi': latest('menu-4_7'),

  'japa-pdf-set-sashimi-20-2': latest('menu-6_11'),
  'japa-pdf-set-sashimi-22-1': latest('menu-6_5'),
  'japa-pdf-set-sashimi-23-3': null,
  'japa-pdf-set-sashimi-24-4': latest('menu-7_2'),
  'japa-pdf-set-sashimi-25-5': latest('menu-7_3'),
  'japa-pdf-set-sashimi-26-6': latest('menu-6_8'),
  'japa-pdf-set-sashimi-33-special': latest('menu-7_9'),

  'japa-pdf-combo-sushi-27-1': latest('menu-8_4'),
  'japa-pdf-combo-sushi-28-2': latest('menu-8_11'),
  'japa-pdf-combo-sushi-29-3': latest('menu-8_3'),

  'japa-pdf-bowl-30-1': latest('menu-9_3'),
  'japa-pdf-bowl-31-2': latest('menu-9_4'),
  'japa-pdf-bowl-32-3': latest('menu-9_10'),
  'japa-pdf-bowl-33-4': latest('menu-9_5'),
  'japa-pdf-bowl-34-5': latest('menu-9_14'),
  'japa-pdf-bowl-35-6': latest('menu-9_13'),

  'japa-pdf-cuon-chien-36-1': null,
  'japa-pdf-cuon-chien-37-2': null,
  'japa-pdf-cuon-chien-38a-3': latest('menu-13_20'),
  'japa-pdf-cuon-chien-39a-4': null,

  'japa-pdf-cuon-inside-38b-1': latest('menu-10_10'),
  'japa-pdf-cuon-inside-39b-2': latest('menu-10_8'),
  'japa-pdf-cuon-inside-40-3': latest('menu-10_4'),
  'japa-pdf-cuon-inside-41-4': latest('menu-10_5'),
  'japa-pdf-cuon-inside-42-5': latest('menu-10_19'),
  'japa-pdf-cuon-inside-43-6': latest('menu-10_7'),
  'japa-pdf-cuon-inside-44-7': latest('menu-10_6'),

  'japa-pdf-gunkan-45-1': latest('menu-11_3'),
  'japa-pdf-gunkan-46-2': latest('menu-11_15'),
  'japa-pdf-gunkan-47-3': latest('menu-11_16'),
  'japa-pdf-gunkan-48-4': latest('menu-11_18'),
  'japa-pdf-gunkan-49-5': latest('menu-11_17'),
  'japa-pdf-gunkan-50-6': latest('menu-11_5'),
  'japa-pdf-gunkan-51-7': latest('menu-11_10'),
  'japa-pdf-gunkan-52-8': latest('menu-11_14'),
  'japa-pdf-gunkan-68-salmon-roe': latest('menu-11_12'),

  'japa-pdf-nigiri-53-1': latest('menu-12_10'),
  'japa-pdf-nigiri-54-2': latest('menu-12_11'),
  'japa-pdf-nigiri-55-3': latest('menu-12_12'),
  'japa-pdf-nigiri-56-4': latest('menu-12_13'),
  'japa-pdf-nigiri-57-5': latest('menu-12_15'),
  'japa-pdf-nigiri-58-6': latest('menu-12_14'),
  'japa-pdf-nigiri-59-7': latest('menu-12_17'),
  'japa-pdf-nigiri-60-8': latest('menu-12_16'),
  'japa-pdf-nigiri-61-9': latest('menu-12_18'),

  'japa-pdf-maki-62-1': latest('menu-13_10'),
  'japa-pdf-maki-63-2': latest('menu-13_23'),
  'japa-pdf-maki-64-3': latest('menu-13_17'),
  'japa-pdf-maki-65-4': latest('menu-13_11'),
  'japa-pdf-maki-66-5': latest('menu-13_19'),
  'japa-pdf-maki-67-6': latest('menu-13_12'),

  'japa-pdf-xien-nuong-84-1': latest('menu-18_4'),
  'japa-pdf-xien-nuong-85-2': latest('menu-18_29'),
  'japa-pdf-xien-nuong-86-3': latest('menu-18_10'),
  'japa-pdf-xien-nuong-87-4': latest('menu-18_9'),
  'japa-pdf-xien-nuong-88-5': latest('menu-18_7'),
  'japa-pdf-xien-nuong-89-6': latest('menu-18_2'),
  'japa-pdf-xien-nuong-90-7': latest('menu-18_5'),
  'japa-pdf-xien-nuong-91-8': latest('menu-18_6'),
  'japa-pdf-xien-nuong-92-9': latest('menu-18_8'),
  'japa-pdf-xien-nuong-93-10': latest('menu-18_26'),
  'japa-pdf-xien-nuong-94-11': latest('menu-18_11'),

  'japa-pdf-salad-95-1': latest('menu-19_5'),
  'japa-pdf-salad-96-2': latest('menu-19_3'),
  'japa-pdf-salad-97-3': latest('menu-19_6'),
  'japa-pdf-salad-98-4': latest('menu-19_4'),

  'japa-pdf-my-com-100-1-1': null,
  'japa-pdf-my-com-100-2-2': null,
  'japa-pdf-my-com-100-3-3': null,
  'japa-pdf-my-com-100-4-4': null,
  'japa-pdf-my-com-101-2-5': null,
  'japa-pdf-my-com-102-6': latest('menu-20_3'),
  'japa-pdf-my-com-103-7': latest('menu-20_4'),
  'japa-pdf-my-com-104-8': null,
  'japa-pdf-my-com-105-9': latest('menu-20_5'),

  'japa-pdf-trang-mieng-141-1': latest('menu-21_6'),
  'japa-pdf-trang-mieng-142-2': latest('menu-21_5'),
  'japa-pdf-trang-mieng-143-3': latest('menu-21_7'),
  'japa-pdf-trang-mieng-144-4': latest('menu-21_8'),

  'japa-pdf-cocktail-106-1': latest('menu-22_6'),
  'japa-pdf-cocktail-107-2': latest('menu-22_5'),
  'japa-pdf-cocktail-108-3': latest('menu-22_4'),
  'japa-pdf-mocktail-109-1': latest('menu-22_14'),
  'japa-pdf-mocktail-110-2': latest('menu-22_9'),
  'japa-pdf-mocktail-111-3': latest('menu-22_11'),
  'japa-pdf-mocktail-112-4': latest('menu-22_13'),
  'japa-pdf-mocktail-113-5': latest('menu-22_16'),
  'japa-pdf-tra-soda-114-1': null,
  'japa-pdf-tra-soda-115-2': latest('menu-22_34'),
  'japa-pdf-tra-soda-116-3': latest('menu-22_35'),
  'japa-pdf-tra-soda-117-4': latest('menu-22_33'),

  'japa-pdf-nuoc-lon-118-1': latest('menu-23_27'),
  'japa-pdf-nuoc-lon-119-2': latest('menu-23_28'),
  'japa-pdf-nuoc-lon-120-3': latest('menu-23_30'),
  'japa-pdf-nuoc-lon-121-4': latest('menu-23_32'),
  'japa-pdf-nuoc-lon-122-5': latest('menu-23_31'),
  'japa-pdf-nuoc-lon-123-6': latest('menu-23_29'),
  'japa-pdf-nuoc-lon-124-7': latest('menu-23_33'),

  'japa-pdf-wine-125-1': latest('menu-24_5'),
  'japa-pdf-wine-126-2': latest('menu-24_8'),
  'japa-pdf-wine-127-3': latest('menu-24_9'),
  'japa-pdf-wine-128-4': latest('menu-24_12'),
  'japa-pdf-wine-129-5': latest('menu-24_18'),
  'japa-pdf-wine-130-6': latest('menu-24_15'),
  'japa-pdf-sake-131-1': latest('menu-24_24'),
  'japa-pdf-sake-132-2': latest('menu-24_29'),
  'japa-pdf-sake-133-3': latest('menu-24_32'),
  'japa-pdf-sake-189-shochikubai': latest('menu-24_41'),
  'japa-pdf-sake-190-kubota': latest('menu-24_44'),
  'japa-pdf-sake-191-kagotobi': latest('menu-24_47'),

  'japa-pdf-bia-134-1': latest('menu-23_3'),
  'japa-pdf-bia-135-2': latest('menu-23_4'),
  'japa-pdf-bia-136-3': latest('menu-23_15'),
  'japa-pdf-bia-137-4': latest('menu-23_17'),
  'japa-pdf-bia-138-5': latest('menu-23_20'),
  'japa-pdf-bia-139-6': latest('menu-23_23'),
  'japa-pdf-bia-140-7': latest('menu-23_10'),
}

async function main() {
  const existing = await prisma.dish.findMany({
    where: { slug: { in: Object.keys(images) } },
    select: { slug: true },
  })
  const existingSlugs = new Set(existing.map(dish => dish.slug).filter(Boolean))
  const missing = Object.keys(images).filter(slug => !existingSlugs.has(slug))
  if (missing.length > 0) console.warn(`Skipped ${missing.length} missing dishes: ${missing.join(', ')}`)

  await prisma.$transaction(
    Object.entries(images)
      .filter(([slug]) => existingSlugs.has(slug))
      .map(([slug, imageUrl]) => prisma.dish.update({ where: { slug }, data: { imageUrl } })),
  )
  console.log(`Updated ${existingSlugs.size} dish images from the 29 Oct menu PDF.`)
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
