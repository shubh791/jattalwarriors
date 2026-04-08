require('dotenv/config');
const { PrismaClient } = require('../app/generated/prisma');

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

async function main() {
  const team1 = await prisma.team.upsert({
    where: { name: 'Thunder Hawks' },
    update: {},
    create: {
      name: 'Thunder Hawks',
      color: '#3b82f6',
      emoji: '⚡',
    },
  });

  const team2 = await prisma.team.upsert({
    where: { name: 'Flame Lions' },
    update: {},
    create: {
      name: 'Flame Lions',
      color: '#ef4444',
      emoji: '🔥',
    },
  });

  await prisma.room.upsert({
    where: { name: 'general' },
    update: {},
    create: { name: 'general' },
  });

  await prisma.room.upsert({
    where: { name: 'thunder-hawks' },
    update: {},
    create: { name: 'thunder-hawks' },
  });

  await prisma.room.upsert({
    where: { name: 'flame-lions' },
    update: {},
    create: { name: 'flame-lions' },
  });

  console.log('Seeded:', { team1, team2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
