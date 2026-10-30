import { Prisma, PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const prices: Record<string, number> = {
  'japa-pdf-khai-vi-2-2': 35_000,
  'japa-pdf-khai-vi-4-4': 25_000,
  'japa-pdf-khai-vi-6-6': 35_000,
  'japa-pdf-khai-vi-7-7': 89_000,
  'japa-pdf-khai-vi-11b-12': 40_000,
  'sashimi-bung-ca-hoi': 125_000,
  'japa-pdf-set-sashimi-20-2': 520_000,
  'japa-pdf-combo-sushi-27-1': 420_000,
  'japa-pdf-combo-sushi-28-2': 270_000,
  'japa-pdf-bowl-31-2': 290_000,
  'japa-pdf-bowl-33-4': 250_000,
  'japa-pdf-bowl-34-5': 150_000,
  'japa-pdf-cuon-inside-41-4': 125_000,
  'japa-pdf-cuon-inside-40-3': 220_000,
  'japa-pdf-salad-95-1': 120_000,
  'japa-pdf-my-com-100-1-1': 120_000,
  'japa-pdf-my-com-100-2-2': 120_000,
  'japa-pdf-my-com-100-3-3': 120_000,
  'japa-pdf-my-com-100-4-4': 125_000,
  'japa-pdf-my-com-101-2-5': 110_000,
  'japa-pdf-mocktail-109-1': 39_000,
  'japa-pdf-mocktail-110-2': 42_000,
  'japa-pdf-mocktail-111-3': 42_000,
  'japa-pdf-mocktail-112-4': 42_000,
  'japa-pdf-mocktail-113-5': 42_000,
  'japa-pdf-tra-soda-115-2': 37_000,
  'japa-pdf-tra-soda-116-3': 37_000,
  'japa-pdf-tra-soda-117-4': 37_000,
  'japa-pdf-bia-137-4': 35_000,
  'japa-pdf-bia-138-5': 37_000,
}

const names: Record<string, string> = {
  'japa-pdf-set-sashimi-20-2': 'Set Sashimi 1',
  'japa-pdf-set-sashimi-22-1': 'Set Sashimi 2',
  'japa-pdf-set-sashimi-26-6': 'Set Sashimi 3',
  'japa-pdf-set-sashimi-24-4': 'Set Sashimi 4',
  'japa-pdf-set-sashimi-25-5': 'Set Sashimi 5',
  'japa-pdf-combo-sushi-27-1': 'Combo 2 người',
}

async function main() {
  await prisma.$transaction(async tx => {
    for (const [slug, price] of Object.entries(prices)) {
      const dish = await tx.dish.findUnique({ where: { slug } })
      if (!dish) throw new Error(`Dish not found: ${slug}`)
      await tx.dish.update({
        where: { id: dish.id },
        data: { price: new Prisma.Decimal(price), currency: 'VND' },
      })
      console.log(`${dish.nameVi}: ${Number(dish.price)} -> ${price} VND`)
    }

    for (const [slug, nameVi] of Object.entries(names)) {
      const dish = await tx.dish.findUnique({ where: { slug } })
      if (!dish) throw new Error(`Dish not found: ${slug}`)
      await tx.dish.update({ where: { id: dish.id }, data: { nameVi } })
      console.log(`${dish.nameVi} -> ${nameVi}`)
    }

    // The new PDF only lists the 720ml bottle for this sake.
    const sawanotsuru = await tx.dish.findUnique({
      where: { slug: 'japa-pdf-sake-132-2' },
      include: { options: { include: { values: true } } },
    })
    if (!sawanotsuru) throw new Error('Dish not found: japa-pdf-sake-132-2')
    await tx.dish.update({
      where: { id: sawanotsuru.id },
      data: { price: new Prisma.Decimal(890_000), currency: 'VND' },
    })
    for (const value of sawanotsuru.options.flatMap(option => option.values)) {
      if (value.labelVi === 'Hũ 240ml') {
        await tx.dishOptionValue.update({ where: { id: value.id }, data: { isActive: false } })
      }
      if (value.labelVi === 'Chai 720ml') {
        await tx.dishOptionValue.update({
          where: { id: value.id },
          data: { priceDelta: new Prisma.Decimal(0), isActive: true },
        })
      }
    }
    console.log(`Sake Deluxe Sawanotsuru: ${Number(sawanotsuru.price)} -> 890000 VND`)
  })
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
