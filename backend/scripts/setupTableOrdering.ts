import { randomBytes } from 'crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  for (let tableNumber = 1; tableNumber <= 200; tableNumber += 1) {
    const existing = await prisma.restaurantTable.findUnique({ where: { tableNumber } })
    if (existing) continue
    await prisma.restaurantTable.create({
      data: {
        tableNumber,
        name: `Bàn ${tableNumber}`,
        qrToken: randomBytes(24).toString('hex'),
      },
    })
  }

  const count = await prisma.restaurantTable.count()
  console.log(`Table ordering ready: ${count} tables.`)
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
