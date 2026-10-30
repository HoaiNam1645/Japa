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
  const [adminRole, staffRole, permissions] = await Promise.all([
    prisma.appRole.findUnique({ where: { key: 'admin' } }),
    prisma.appRole.findUnique({ where: { key: 'staff' } }),
    prisma.permission.findMany({ where: { key: { startsWith: 'table_orders.' } } }),
  ])
  if (adminRole) {
    await prisma.rolePermission.createMany({
      data: permissions.flatMap(permission => [
        { roleId: adminRole.id, permissionId: permission.id },
        ...(
          staffRole && ['table_orders.admin.view', 'table_orders.admin.complete', 'table_orders.admin.history'].includes(permission.key)
            ? [{ roleId: staffRole.id, permissionId: permission.id }]
            : []
        ),
      ]),
      skipDuplicates: true,
    })
  }
  console.log(`Table ordering ready: ${count} tables.`)
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
