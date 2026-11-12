import { hash } from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  'Teknologi Informasi',
  'Administrasi & Operasional',
  'Penjualan & Pemasaran',
  'Keuangan & Akuntansi',
  'Pendidikan',
  'Kesehatan',
  'Kuliner & Perhotelan',
  'Manufaktur & Produksi',
  'Logistik & Transportasi',
  'Konstruksi & Properti',
  'Kreatif & Media',
  'Layanan Pelanggan',
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main(): Promise<void> {
  // Kategori adalah data referensi, bukan data lowongan demo.
  for (const name of categories) {
    await prisma.jobCategory.upsert({
      where: { slug: slugify(name) },
      update: { name },
      create: { name, slug: slugify(name) },
    });
  }
  console.log(`Seeded ${categories.length} kategori referensi.`);

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? 'Admin PejuangLoker';

  if (!email || !password) {
    console.log(
      'ADMIN_EMAIL / ADMIN_PASSWORD tidak diisi. Akun admin tidak dibuat.',
    );
    return;
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD minimal 8 karakter.');
  }

  await prisma.user.upsert({
    where: { email },
    update: { role: Role.ADMIN, name },
    create: {
      email,
      name,
      passwordHash: await hash(password, 12),
      role: Role.ADMIN,
      profile: { create: {} },
      notificationPreference: { create: {} },
    },
  });
  console.log(`Akun admin siap: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
