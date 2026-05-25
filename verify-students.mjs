import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const grades = await prisma.grade.findMany({
    include: { subject: true },
    take: 10,
    orderBy: { id: 'desc' }
  });

  console.log('\n=== Recent Grade Records (Students) ===\n');
  grades.forEach((g, i) => {
    console.log(`${i + 1}. ${g.studentName} - Subject: ${g.subject.title}`);
  });

  const totalCount = await prisma.grade.count();
  console.log(`\nTotal grades in database: ${totalCount}`);
  
  await prisma.$disconnect();
} catch (error) {
  console.error('Error:', error.message);
  await prisma.$disconnect();
  process.exit(1);
}
