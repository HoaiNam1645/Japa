import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

type DishInput = {
  slug: string
  nameVi: string
  nameEn: string
  price: number
  imageUrl?: string
  descriptionVi?: string
  descriptionEn?: string
  featured?: boolean
  legacyNames?: string[]
}

type CategoryInput = {
  slug: string
  nameVi: string
  nameEn: string
  dishes: DishInput[]
}

const image = (name: string) => `/dishes/japa-pdf/new/${name}.webp`

const sections: CategoryInput[] = [
  {
    slug: 'japa-pdf-wagyu',
    nameVi: 'Wagyu A5',
    nameEn: 'Wagyu A5',
    dishes: [
      {
        slug: 'japa-pdf-wagyu-90',
        nameVi: 'Wagyu A5 Steak 200gr',
        nameEn: 'Wagyu A5 Steak 200g',
        price: 890000,
        imageUrl: image('wagyu-a5-steak-v2'),
        descriptionVi: 'Thăn lưng thượng hạng, nổi bật với vân mỡ cẩm thạch tuyệt đẹp, kết cấu mềm tan cùng vị béo ngọt đậm đà.',
        descriptionEn: 'Premium striploin with exquisite marbling, a melt-in-your-mouth texture and a rich, naturally buttery flavor.',
        featured: true,
        legacyNames: ['Bò Wagyu A4'],
      },
      {
        slug: 'japa-pdf-wagyu-91',
        nameVi: 'Sườn rút xương Wagyu A5 150g',
        nameEn: 'A5 Boneless Wagyu Short Ribs 150g',
        price: 750000,
        imageUrl: image('wagyu-a5-short-ribs-v2'),
        descriptionVi: 'Thịt sườn bò Wagyu Nhật A5 không xương, thơm béo tự nhiên và mềm mọng.',
        descriptionEn: 'Japanese A5 boneless Wagyu rib cap with natural richness and a tender, juicy texture.',
      },
    ],
  },
  {
    slug: 'japa-pdf-nuong-tai-ban',
    nameVi: 'Nướng tại bàn',
    nameEn: 'Tabletop BBQ',
    dishes: [
      { slug: 'japa-pdf-nuong-tai-ban-95', nameVi: 'Combo 2 người', nameEn: 'BBQ Combo for Two', price: 345000, imageUrl: image('combo-nuong-2-nguoi'), descriptionVi: 'Ba chỉ heo nướng 150g, ba chỉ bò nướng 150g, tôm sú, xúc xích Đức', descriptionEn: 'Grilled pork belly 150g, grilled beef belly 150g, black tiger shrimp and German sausage', featured: true },
      { slug: 'japa-pdf-nuong-tai-ban-96', nameVi: 'Combo nướng Hoàng Gia 4PAX', nameEn: 'Royal BBQ Combo 4PAX', price: 590000, imageUrl: image('combo-nuong-hoang-gia'), descriptionVi: 'Bò Aukobe 150g, ba chỉ heo 150g, dẻ sườn bò 120g, tôm sú 120g', descriptionEn: 'Aukobe beef 150g, pork belly 150g, beef rib fingers 120g and black tiger shrimp 120g' },
      { slug: 'japa-pdf-nuong-tai-ban-97', nameVi: 'Ba chỉ heo', nameEn: 'Pork Belly', price: 99000, imageUrl: image('ba-chi-heo') },
      { slug: 'japa-pdf-nuong-tai-ban-98', nameVi: 'Nọng má heo', nameEn: 'Pork Jowl', price: 110000, imageUrl: image('nong-ma-heo') },
      { slug: 'japa-pdf-nuong-tai-ban-99', nameVi: 'Dẻ sườn bò Mỹ', nameEn: 'American Beef Short Ribs', price: 145000, imageUrl: image('de-suon-bo-my') },
      { slug: 'japa-pdf-nuong-tai-ban-100', nameVi: 'Ba chỉ bò Mỹ', nameEn: 'US Beef Belly', price: 120000, imageUrl: image('ba-chi-bo-my') },
    ],
  },
  {
    slug: 'japa-pdf-lau',
    nameVi: 'Món lẩu',
    nameEn: 'Hotpot',
    dishes: [
      { slug: 'japa-pdf-lau-110', nameVi: 'Lẩu cá hồi', nameEn: 'Salmon Hotpot', price: 450000, imageUrl: image('lau-ca-hoi'), descriptionVi: 'Cá hồi sashimi, đầu cá hồi, rau, đậu hũ, bún', descriptionEn: 'Salmon sashimi, salmon head, vegetables, tofu and vermicelli', featured: true },
      { slug: 'japa-pdf-lau-111', nameVi: 'Lẩu bò', nameEn: 'Beef Hotpot', price: 350000, imageUrl: image('lau-bo'), descriptionVi: 'Thịt bò, xương bò, mì udon, rau, nước lẩu', descriptionEn: 'Beef, beef bones, udon noodles, vegetables and hotpot broth' },
      { slug: 'japa-pdf-lau-112', nameVi: 'Lẩu hải sản', nameEn: 'Seafood Hotpot', price: 390000, imageUrl: image('lau-hai-san'), descriptionVi: 'Cá hồi, mực, tôm, rau, cá viên', descriptionEn: 'Salmon, squid, shrimp, vegetables and fish balls' },
      { slug: 'japa-pdf-lau-seaweed', nameVi: 'Lá rong biển', nameEn: 'Seaweed Sheet', price: 20000, imageUrl: image('la-rong-bien') },
      { slug: 'japa-pdf-lau-kimchi', nameVi: 'Kim chi', nameEn: 'Kimchi', price: 25000, imageUrl: image('kim-chi') },
      { slug: 'japa-pdf-lau-mustard-greens', nameVi: 'Rau cải', nameEn: 'Mustard Greens', price: 20000, imageUrl: image('rau-cai') },
    ],
  },
  {
    slug: 'japa-pdf-mon-nhau',
    nameVi: 'Món nhậu kiểu Nhật',
    nameEn: 'Japanese-Style Drinking Snacks',
    dishes: [
      { slug: 'japa-pdf-mon-nhau-115', nameVi: 'Lươn nướng', nameEn: 'Grilled Eel Kabayaki', price: 190000, imageUrl: image('luon-nuong'), legacyNames: ['Lươn nướng 100g'] },
      { slug: 'japa-pdf-mon-nhau-116', nameVi: 'Cá thu đao Nhật nướng', nameEn: 'Grilled Salted Pacific Saury', price: 95000, imageUrl: image('ca-thu-dao-nuong') },
      { slug: 'japa-pdf-mon-nhau-117', nameVi: 'Lườn ngỗng nướng', nameEn: 'Grilled Goose Breast', price: 120000, imageUrl: image('luon-ngong-nuong') },
      { slug: 'japa-pdf-mon-nhau-118', nameVi: 'Đầu cá hồi nướng', nameEn: 'Grilled Salmon Head', price: 90000, imageUrl: image('dau-ca-hoi-nuong') },
      { slug: 'japa-pdf-mon-nhau-119', nameVi: 'Hàu nướng phô mai 2PCS', nameEn: 'Grilled Oysters with Cheese 2PCS', price: 90000, imageUrl: image('hau-nuong-pho-mai'), legacyNames: ['Hàu nướng mỡ hành 2PCS'] },
    ],
  },
]

const categoryOrder = [
  'japa-pdf-khai-vi',
  'japa-pdf-sashimi',
  'japa-pdf-set-sashimi',
  'japa-pdf-combo-sushi',
  'japa-pdf-bowl',
  'japa-pdf-cuon-chien',
  'japa-pdf-cuon-inside',
  'japa-pdf-gunkan',
  'japa-pdf-nigiri',
  'japa-pdf-maki',
  'japa-pdf-wagyu',
  'japa-pdf-nuong-tai-ban',
  'japa-pdf-lau',
  'japa-pdf-mon-nhau',
  'japa-pdf-xien-nuong',
  'japa-pdf-salad',
  'japa-pdf-my-com',
  'japa-pdf-trang-mieng',
  'japa-pdf-cocktail',
  'japa-pdf-mocktail',
  'japa-pdf-tra-soda',
  'japa-pdf-nuoc-lon',
  'japa-pdf-wine',
  'japa-pdf-sake',
  'japa-pdf-bia',
]

async function main() {
  await prisma.$transaction(async tx => {
    const archive = await tx.category.upsert({
      where: { slug: 'archive-before-japa-pdf-20261026' },
      create: { slug: 'archive-before-japa-pdf-20261026', nameVi: 'Lưu trữ menu cũ trước 26/10/2026', nameEn: 'Archived menu before 26 Oct 2026', displayOrder: 9999, isActive: false },
      update: { isActive: false, displayOrder: 9999 },
    })

    const desiredIds: bigint[] = []

    for (const category of sections) {
      const savedCategory = await tx.category.upsert({
        where: { slug: category.slug },
        create: { slug: category.slug, nameVi: category.nameVi, nameEn: category.nameEn, displayOrder: 0, isActive: true },
        update: { nameVi: category.nameVi, nameEn: category.nameEn, isActive: true },
      })

      for (const [dishIndex, dish] of category.dishes.entries()) {
        const names = [dish.nameVi, ...(dish.legacyNames ?? [])]
        const bySlug = await tx.dish.findUnique({ where: { slug: dish.slug } })
        const existing = bySlug ?? await tx.dish.findFirst({
          where: { nameVi: { in: names }, category: { slug: { startsWith: 'japa-pdf-' } } },
          orderBy: { id: 'asc' },
        })
        const data = {
          categoryId: savedCategory.id,
          slug: dish.slug,
          nameVi: dish.nameVi,
          nameEn: dish.nameEn,
          descriptionVi: dish.descriptionVi ?? null,
          descriptionEn: dish.descriptionEn ?? null,
          price: dish.price,
          currency: 'VND',
          imageUrl: dish.imageUrl ?? existing?.imageUrl ?? null,
          isAvailable: true,
          isFeatured: dish.featured ?? false,
          spicyLevel: 0,
          displayOrder: dishIndex + 1,
        }
        const savedDish = existing
          ? await tx.dish.update({ where: { id: existing.id }, data })
          : await tx.dish.create({ data })
        desiredIds.push(savedDish.id)
      }
    }

    const managedSlugs = sections.map(section => section.slug)
    const obsolete = await tx.dish.findMany({
      where: { category: { slug: { in: managedSlugs } }, id: { notIn: desiredIds } },
      select: { id: true, _count: { select: { orderItems: true } } },
    })
    const obsoleteIds = obsolete.map(dish => dish.id)
    if (obsoleteIds.length > 0) await tx.cartItem.deleteMany({ where: { dishId: { in: obsoleteIds } } })

    const referencedIds = obsolete.filter(dish => dish._count.orderItems > 0).map(dish => dish.id)
    const removableIds = obsolete.filter(dish => dish._count.orderItems === 0).map(dish => dish.id)
    if (referencedIds.length > 0) {
      await tx.dish.updateMany({ where: { id: { in: referencedIds } }, data: { categoryId: archive.id, isAvailable: false, isFeatured: false } })
    }
    if (removableIds.length > 0) await tx.dish.deleteMany({ where: { id: { in: removableIds } } })

    for (const [index, slug] of categoryOrder.entries()) {
      await tx.category.updateMany({ where: { slug }, data: { displayOrder: index + 1 } })
    }
  }, { timeout: 120000 })

  const result = await prisma.category.findMany({
    where: { slug: { in: sections.map(section => section.slug) } },
    orderBy: { displayOrder: 'asc' },
    select: { slug: true, nameVi: true, displayOrder: true, _count: { select: { dishes: true } } },
  })
  console.log(JSON.stringify(result, null, 2))
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
