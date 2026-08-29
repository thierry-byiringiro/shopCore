import { PrismaClient, Role, ShopStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const superAdminPassword = await bcrypt.hash('admin123', 10);
  const shopPassword = await bcrypt.hash('shop123', 10);

  // 1. Create Super Admin
  await prisma.user.upsert({
    where: { email: 'superadmin@shopcore.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'superadmin@shopcore.com',
      passwordHash: superAdminPassword,
      role: Role.SUPER_ADMIN,
    },
  });

  // 2. Create Sample Shop
  const shop = await prisma.shop.create({
    data: {
      name: 'Downtown Supermarket',
      ownerName: 'Deric N.',
      phone: '+250780000000',
      baseCurrency: 'RWF',
      status: ShopStatus.ACTIVE,
      exchangeRates: {
        create: [
          { currencyCode: 'RWF', rateToBase: 1.0 },
          { currencyCode: 'USD', rateToBase: 1350.0 },
          { currencyCode: 'CDF', rateToBase: 0.5 },
        ],
      },
      users: {
        create: [
          {
            name: 'Shop Manager',
            email: 'admin@downtown.com',
            passwordHash: shopPassword,
            role: Role.SHOP_ADMIN,
          },
          {
            name: 'Main Cashier',
            email: 'cashier@downtown.com',
            passwordHash: shopPassword,
            role: Role.CASHIER,
          },
        ],
      },
      products: {
        create: [
          {
            name: 'Maize Flour (25kg)',
            sku: 'MAIZ-25',
            costPrice: 18000,
            sellingPrice: 22000,
            defaultCurrency: 'RWF',
            currentStock: 40,
            minStockAlert: 10,
          },
          {
            name: 'Banana Juice Bottle',
            sku: 'JUICE-BAN',
            costPrice: 1.2,
            sellingPrice: 2.0,
            defaultCurrency: 'USD',
            currentStock: 100,
            minStockAlert: 15,
          },
          {
            name: 'Cooking Oil (5L)',
            sku: 'OIL-5L',
            costPrice: 8500,
            sellingPrice: 10500,
            defaultCurrency: 'RWF',
            currentStock: 25,
            minStockAlert: 5,
          },
          {
            name: 'Congo Snacks Pack',
            sku: 'SNK-CONGO',
            costPrice: 3500,
            sellingPrice: 5000,
            defaultCurrency: 'CDF',
            currentStock: 80,
            minStockAlert: 15,
          },
        ],
      },
    },
  });

  console.log('Database seeded successfully with shop:', shop.name);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });