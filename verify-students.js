const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

(async () => {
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

    console.log(`\nTotal grades in database: ${await prisma.grade.count()}`);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
})();
