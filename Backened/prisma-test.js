const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.count();
  const students = await prisma.student.count();
  const classrooms = await prisma.classroom.count();
  console.log('Counts:', { users, students, classrooms });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
