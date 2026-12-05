/**
 * Database seed — idempotent, UPSERT pattern.
 *
 * Chạy:
 *   npx prisma db seed       (qua config "prisma.seed" trong package.json)
 *   npm run seed              (alias)
 *
 * Lệnh này CHỈ INSERT/UPDATE — KHÔNG xoá data. Gọi nhiều lần an toàn.
 *
 * Workflow chuẩn (dev + production):
 *   1. npx prisma migrate deploy   — apply migrations chưa run (forward-only)
 *   2. npx prisma db seed          — seed dữ liệu khởi tạo / cập nhật cấu hình
 *
 * Dev workflow khi sửa schema.prisma:
 *   1. Sửa prisma/schema.prisma
 *   2. npx prisma migrate dev --name <change_name>   — tạo migration mới + apply
 *   3. (Optional) npx prisma db seed                  — refresh seed nếu cần
 *
 * KHÔNG dùng `prisma migrate reset` hay `db push --force-reset` trong production.
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
// Import route registry để populate definePermission() calls trước khi sync.
// CHÚ Ý: side-effect import — tất cả file route được load → registry đầy đủ.
import '../src/routes'
import { syncPermissionsFromRegistry } from '../src/lib/permissionSync'

const prisma = new PrismaClient()

// =====================================================================
// Users
// =====================================================================

async function seedUsers() {
  // No hard-coded accounts: the first admin is created only when SEED_ADMIN_EMAIL
  // and SEED_ADMIN_PASSWORD are provided (never a default password on production).
  const email    = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) {
    console.log('  · users: skipped (set SEED_ADMIN_EMAIL + SEED_ADMIN_PASSWORD to create the first admin)')
    return
  }
  if (password.length < 12) throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters')

  await prisma.user.upsert({
    where:  { email },
    update: {},  // exists → keep as is (never overwrite a changed password)
    create: {
      email,
      passwordHash:    await bcrypt.hash(password, 12),
      fullName:        'JAPA Admin',
      role:            'admin',
      emailVerifiedAt: new Date(),
    },
  })
}

// =====================================================================
// Store settings (single row, id=1)
// =====================================================================

async function seedStoreSettings() {
  // Giờ mở cửa 08/2026: Mo 12:30–22:30, Di–So 11:30–22:30. openHours gate đơn ONLINE.
  const openHours = {
    mon: ['12:30', '22:30'],
    tue: ['11:30', '22:30'],
    wed: ['11:30', '22:30'],
    thu: ['11:30', '22:30'],
    fri: ['11:30', '22:30'],
    sat: ['11:30', '22:30'],
    sun: ['11:30', '22:30'],
  }
  await prisma.storeSettings.upsert({
    where:  { id: 1 },
    update: {},   // tồn tại → giữ admin's edits
    create: {
      id:                 1,
      name:               'JAPA Restaurant',
      hotline:            '035 775 2290',
      email:              null,
      address:            '187 Đường 30/4, Hòa Cường, Đà Nẵng',
      lat:                16.0398085,
      lng:                108.2154939,
      openHoursJson:      openHours,
      paypalEmail:        null,
      paypalMeLink:       null,
      bankQrImageUrl:     null,
      bankAccountName:    null,
      bankAccountNo:      null,
      bankName:           null,
      deliveryRadiusKm:   15,
      deliveryBaseFee:    0,
      deliveryPerKm:      0,
      freeShipThreshold:  0,
      kitchenPrepMinutes: 25,
      routingProvider:    'osrm',
      defaultCurrency:    'VND',
    },
  })
}


// =====================================================================
// Roles + permissions (RBAC)
// =====================================================================

/**
 * 3 system role:
 *   - admin    → tất cả permission
 *   - staff    → STAFF_PERMISSIONS (curate dưới đây — orders + read các thứ khác)
 *   - customer → không có admin permission
 *
 * System role không xóa được (isSystem=true). Admin có thể tạo thêm custom roles
 * qua UI /admin/roles (Phase 3).
 *
 * Idempotent: chạy nhiều lần OK. Permission có sẵn ở DB nhưng không assign vẫn an toàn.
 */

const STAFF_PERMISSIONS = [
  // Orders — view + xử lý đơn (không sửa, không hủy admin-level)
  'orders.admin.list',
  'orders.admin.overdue',
  'orders.status.change',
  'orders.cancel',          // staff cancel bị giới hạn trong handler (state machine)
  // Customers — chỉ list/read (không update/deactivate)
  'customers.list',
  'customers.read',
  // Promotions — read-only
  'promotions.list',
  'promotions.read',
]

async function seedRolesAndPermissions() {
  // 1. Sync permissions từ code registry → DB
  const syncResult = await syncPermissionsFromRegistry()
  const synced = syncResult.added.length + syncResult.updated.length + syncResult.reactivated.length
  console.log(`  ✓ permissions synced — added=${syncResult.added.length} updated=${syncResult.updated.length} reactivated=${syncResult.reactivated.length} deprecated=${syncResult.deprecated.length}`)

  // 2. Upsert 3 system roles
  const adminRole = await prisma.appRole.upsert({
    where:  { key: 'admin' },
    update: { name: 'Administrator', description: 'Toàn quyền hệ thống', isSystem: true },
    create: { key: 'admin',    name: 'Administrator', description: 'Toàn quyền hệ thống', isSystem: true },
  })
  const staffRole = await prisma.appRole.upsert({
    where:  { key: 'staff' },
    update: { name: 'Staff', description: 'Nhân viên — xử lý đơn hàng', isSystem: true },
    create: { key: 'staff',    name: 'Staff', description: 'Nhân viên — xử lý đơn hàng', isSystem: true },
  })
  const customerRole = await prisma.appRole.upsert({
    where:  { key: 'customer' },
    update: { name: 'Customer', description: 'Khách hàng', isSystem: true },
    create: { key: 'customer', name: 'Customer', description: 'Khách hàng', isSystem: true },
  })

  // 3. Admin role → tất cả permissions (loại bỏ deprecated)
  const allPerms = await prisma.permission.findMany({
    where:  { isDeprecated: false },
    select: { id: true, key: true },
  })

  await assignPermissionsToRole(adminRole.id, allPerms.map(p => p.id))
  console.log(`  ✓ role:admin → ${allPerms.length} permissions`)

  // 4. Staff role → STAFF_PERMISSIONS (lookup id từ key)
  const staffPermIds = allPerms.filter(p => STAFF_PERMISSIONS.includes(p.key)).map(p => p.id)
  await assignPermissionsToRole(staffRole.id, staffPermIds)
  console.log(`  ✓ role:staff → ${staffPermIds.length} permissions`)

  // 5. Customer role → 0 permissions
  await assignPermissionsToRole(customerRole.id, [])
  console.log(`  ✓ role:customer → 0 permissions`)

  // 6. Auto-assign role theo users.role enum cho user đã tồn tại
  //    (chỉ insert nếu chưa có — không xóa role assignment do admin đã add tay)
  const allUsers = await prisma.user.findMany({ select: { id: true, role: true } })
  for (const u of allUsers) {
    const targetRoleId =
      u.role === 'admin'    ? adminRole.id    :
      u.role === 'staff'    ? staffRole.id    :
                              customerRole.id
    await prisma.userRole.upsert({
      where:  { userId_roleId: { userId: u.id, roleId: targetRoleId } },
      update: {},
      create: { userId: u.id, roleId: targetRoleId },
    })
  }
  console.log(`  ✓ user_roles — assigned theo enum cho ${allUsers.length} users`)

  if (synced > 0) {
    console.log(`     (${syncResult.added.length} new permission keys vừa được tự động assign cho admin)`)
  }
}

/** Replace toàn bộ permissions của 1 role bằng danh sách mới — idempotent. */
async function assignPermissionsToRole(roleId: bigint, permissionIds: bigint[]) {
  await prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({ where: { roleId } })
    if (permissionIds.length > 0) {
      await tx.rolePermission.createMany({
        data: permissionIds.map(pid => ({ roleId, permissionId: pid })),
      })
    }
  })
}

// =====================================================================
// Main
// =====================================================================

async function main() {
  console.log('🌱  Seeding database (idempotent)…\n')

  await seedUsers()
  console.log('  ✓ users')

  await seedStoreSettings()
  console.log('  ✓ store_settings')

  // Menu is NOT seeded: JAPA's menu is managed in Admin / scripts/importJapaPdfMenu.ts.

  await seedRolesAndPermissions()

  console.log('\n✓ Seed done.')
}

main()
  .catch(e => {
    console.error('\n[seed failed]', e)
    process.exit(1)
  })
  .finally(() => void prisma.$disconnect())
