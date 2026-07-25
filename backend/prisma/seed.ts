import bcrypt from 'bcrypt';
// Import your already-configured Prisma client!
// (If your prismaClient.js is not in the src folder, adjust this path accordingly)
import prisma from '../src/prismaClient.js';

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'ndikumanaderick12@gmail.com' },
    update: {}, // Do nothing if the user already exists
    create: {
      email: 'ndikumanaderick12@gmail.com',
      name: 'System Admin',
      password: hashedPassword,
      role: 'SUPER_ADMIN', 
    },
  });

  console.log(`✅ Default Super Admin seeded successfully: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });