import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const teachers = await prisma.user.findMany({
  where: { role: 'TEACHER' }
});

console.log('\n=== Teachers in Database ===\n');
teachers.forEach(t => {
  console.log(`Name: ${t.name}`);
  console.log(`Email: ${t.email}`);
  console.log('---');
});

await prisma.$disconnect();
