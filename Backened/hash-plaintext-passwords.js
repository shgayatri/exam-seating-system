const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

(async () => {
  const prisma = new PrismaClient();
  try {
    const users = await prisma.user.findMany();
    let updated = 0;
    for (const u of users) {
      const pw = u.password || '';
      if (!pw.startsWith('$2')) {
        console.log('Hashing plaintext password for user:', u.email || u.username);
        const hashed = await bcrypt.hash(pw, 10);
        await prisma.user.update({ where: { id: u.id }, data: { password: hashed } });
        updated++;
      }
    }
    console.log('Done. Updated users:', updated);
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
})();
