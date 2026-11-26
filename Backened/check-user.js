const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

(async () => {
  const prisma = new PrismaClient();
  try {
    const email = 'newadmin@gmail.com';
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.log('User not found:', email);
      process.exit(0);
    }
    console.log('User record:');
    console.log({ id: user.id, email: user.email, username: user.username, passwordHash: user.password, role: user.role });

    const plain = 'Admin@1234';
    const match = await bcrypt.compare(plain, user.password);
    console.log('bcrypt.compare with provided password result:', match);
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
})();
