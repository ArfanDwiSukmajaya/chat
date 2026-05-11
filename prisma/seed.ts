import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Sedang membuat data hirarki dan user (Simple Mode)...');

  // 1. Buat Regional
  const regional = await prisma.regional.upsert({
    where: { name: 'Trans Nusantara' },
    update: {},
    create: { name: 'Trans Nusantara' },
  });

  // 2. Buat Ruas
  const ruasBali = await prisma.ruas.upsert({
    where: { name: 'BALI-MANDARA' },
    update: {},
    create: { name: 'BALI-MANDARA', regionalId: regional.id },
  });

  // 3. Buat Gerbang
  const gerbangNusaDua = await prisma.gerbang.upsert({
    where: { name: 'NUSA DUA' },
    update: {},
    create: { name: 'NUSA DUA', ruasId: ruasBali.id },
  });

  // 4. Buat Users (3 User Saja dalam 1 Jalur)
  
  // Regional
  await prisma.user.upsert({
    where: { username: 'siti_regional' },
    update: { regionalId: regional.id },
    create: {
      username: 'siti_regional',
      fullName: 'Siti Regional Manager',
      role: 'Regional',
      regionalId: regional.id,
    },
  });

  // RO (Bali Mandara)
  await prisma.user.upsert({
    where: { username: 'deni_ro' },
    update: { ruasId: ruasBali.id },
    create: {
      username: 'deni_ro',
      fullName: 'Deni Relationship Officer',
      role: 'RO',
      ruasId: ruasBali.id,
    },
  });

  // MT (Nusa Dua - di bawah Bali Mandara)
  await prisma.user.upsert({
    where: { username: 'budi_mt' },
    update: { gerbangId: gerbangNusaDua.id },
    create: {
      username: 'budi_mt',
      fullName: 'Budi Maintenance Team',
      role: 'MT',
      gerbangId: gerbangNusaDua.id,
      ruasId: ruasBali.id, // Pastikan ruasId juga terisi
    },
  });

  console.log('Seed Hirarki (Simple) berhasil!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });