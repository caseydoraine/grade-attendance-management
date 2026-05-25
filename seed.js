import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@deped.gov.ph';
  const password = 'adminpassword123'; // Change this to a secure password
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'System Administrator',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log(`Admin account created: ${adminEmail}`);
  console.log(`Password: ${password}`);

  // Create test teachers
  const teacherPassword = await bcrypt.hash('teacher123', 10);

  const teacher1 = await prisma.user.upsert({
    where: { email: 'teacher1@deped.gov.ph' },
    update: {},
    create: {
      email: 'teacher1@deped.gov.ph',
      name: 'Maria Santos',
      password: teacherPassword,
      role: 'TEACHER',
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: 'teacher2@deped.gov.ph' },
    update: {},
    create: {
      email: 'teacher2@deped.gov.ph',
      name: 'Juan Cruz',
      password: teacherPassword,
      role: 'TEACHER',
    },
  });

  console.log(`Teacher 1 created: teacher1@deped.gov.ph (Password: teacher123)`);
  console.log(`Teacher 2 created: teacher2@deped.gov.ph (Password: teacher123)`);
}

main().catch(e => {
  console.error('Seed failed:', e);
  process.exit(1);
}).finally(() => prisma.$disconnect());