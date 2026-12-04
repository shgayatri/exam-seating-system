const { PrismaClient } = require('@prisma/client');

(async () => {
  const email = process.env.CHECK_USER_EMAIL;
  if (!email) {
    console.error('Set CHECK_USER_EMAIL to check an account.');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.log('User not found.');
      return;
    }
    console.log('User found. Password verification is intentionally not logged.');
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
})();
