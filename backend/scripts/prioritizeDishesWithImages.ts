import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
    include: {
      dishes: {
        where: { isAvailable: true },
        orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
      },
    },
  })

  let updated = 0
  for (const category of categories) {
    const ordered = [
      ...category.dishes.filter(dish => Boolean(dish.imageUrl?.trim())),
      ...category.dishes.filter(dish => !dish.imageUrl?.trim()),
    ]

    await prisma.$transaction(
      ordered.map((dish, index) => prisma.dish.update({
        where: { id: dish.id },
        data: { displayOrder: index + 1 },
      })),
    )
    updated += ordered.length
    console.log(`${category.nameVi}: ${ordered.filter(dish => dish.imageUrl).length} món có ảnh / ${ordered.length} món`)
  }

  console.log(`Updated display order for ${updated} dishes in ${categories.length} categories.`)
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
