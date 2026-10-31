import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const latest = (name: string) => `/dishes/japa-pdf/latest/${name}.webp`
const appetizer = (name: string) => `/dishes/japa-pdf/normalized/appetizers/${name}.webp`

async function main() {
  await prisma.$transaction(async tx => {
    const categories = await tx.category.findMany({
      where: { slug: { in: ['japa-pdf-khai-vi', 'japa-pdf-set-sashimi', 'japa-pdf-gunkan', 'japa-pdf-sake', 'japa-pdf-tra-soda'] } },
      select: { id: true, slug: true },
    })
    const categoryId = new Map(categories.map(category => [category.slug, category.id]))
    const getCategory = (slug: string) => {
      const id = categoryId.get(slug)
      if (!id) throw new Error(`Category not found: ${slug}`)
      return id
    }

    const dishes = [
      {
        slug: 'japa-pdf-khai-vi-5-muc-chien-mam', category: 'japa-pdf-khai-vi',
        nameVi: 'Mực chiên mắm', nameEn: 'Fried Squid with Fish Sauce', price: 150_000,
        imageUrl: appetizer('menu-3_16-v2'), displayOrder: 5,
      },
      {
        slug: 'japa-pdf-khai-vi-10-kim-chi', category: 'japa-pdf-khai-vi',
        nameVi: 'Kim chi', nameEn: 'Kimchi', price: 30_000,
        imageUrl: null, displayOrder: 10,
      },
      {
        slug: 'japa-pdf-set-sashimi-33-special', category: 'japa-pdf-set-sashimi',
        nameVi: 'Set Sashimi đặc biệt', nameEn: 'Special Sashimi Set', price: 1_200_000,
        imageUrl: latest('menu-7_9'), displayOrder: 6,
      },
      {
        slug: 'japa-pdf-gunkan-68-salmon-roe', category: 'japa-pdf-gunkan',
        nameVi: 'Gunkan trứng cá hồi', nameEn: 'Salmon Roe Gunkan', price: 190_000,
        imageUrl: latest('menu-11_12'), displayOrder: 9,
      },
      {
        slug: 'japa-pdf-sake-189-shochikubai', category: 'japa-pdf-sake',
        nameVi: 'Shochikubai Sake', nameEn: 'Shochikubai Sake', price: 420_000,
        imageUrl: latest('menu-24_41'), displayOrder: 4,
      },
      {
        slug: 'japa-pdf-sake-190-kubota', category: 'japa-pdf-sake',
        nameVi: 'Kubota Junmai Sake', nameEn: 'Kubota Junmai Sake', price: 1_600_000,
        imageUrl: latest('menu-24_44'), displayOrder: 5,
      },
      {
        slug: 'japa-pdf-sake-191-kagotobi', category: 'japa-pdf-sake',
        nameVi: 'Kagatobi Sake', nameEn: 'Kagatobi Sake', price: 1_500_000,
        imageUrl: latest('menu-24_47'), displayOrder: 6,
      },
    ]

    for (const dish of dishes) {
      await tx.dish.upsert({
        where: { slug: dish.slug },
        create: {
          categoryId: getCategory(dish.category), slug: dish.slug,
          nameVi: dish.nameVi, nameEn: dish.nameEn, price: dish.price,
          currency: 'VND', imageUrl: dish.imageUrl, isAvailable: true,
          displayOrder: dish.displayOrder, spicyLevel: 0,
        },
        update: {
          categoryId: getCategory(dish.category), nameVi: dish.nameVi, nameEn: dish.nameEn,
          price: dish.price, currency: 'VND', imageUrl: dish.imageUrl,
          isAvailable: true, displayOrder: dish.displayOrder,
        },
      })
    }

    const shrimpTempura = await tx.dish.findUnique({ where: { slug: 'japa-pdf-khai-vi-10-10' } })
    if (shrimpTempura) {
      await tx.dish.update({
        where: { id: shrimpTempura.id },
        data: { nameVi: 'Tôm chiên cơm', nameEn: 'Shrimp Tempura', price: 110_000, currency: 'VND' },
      })
    }

    await tx.dish.updateMany({
      where: { categoryId: getCategory('japa-pdf-tra-soda'), nameVi: 'Trà thảo mộc' },
      data: { isAvailable: false },
    })

    const shochikubai = await tx.dish.findUnique({ where: { slug: 'japa-pdf-sake-189-shochikubai' } })
    if (!shochikubai) throw new Error('Shochikubai dish was not created')
    await tx.dishOption.deleteMany({ where: { dishId: shochikubai.id } })
    await tx.dishOption.create({
      data: {
        dishId: shochikubai.id, nameVi: 'Dung tích', nameEn: 'Serving size',
        type: 'single', isRequired: true, displayOrder: 1,
        values: {
          create: [
            { labelVi: 'Chai 300ml', labelEn: '300ml Bottle', priceDelta: 0, displayOrder: 1 },
            { labelVi: 'Chai 720ml', labelEn: '720ml Bottle', priceDelta: 430_000, displayOrder: 2 },
            { labelVi: 'Chai 1800ml', labelEn: '1800ml Bottle', priceDelta: 1_130_000, displayOrder: 3 },
          ],
        },
      },
    })
  }, { timeout: 120_000 })

  console.log('Synchronized all dishes missing from the 29 Oct JAPA menu.')
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
