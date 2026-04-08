import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../app/generated/prisma/client.ts';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear old teams (cascade handled by nullifying user teamId first)
  await prisma.user.updateMany({ data: { teamId: null } });
  await prisma.team.deleteMany();

  const team1 = await prisma.team.create({
    data: {
      name: 'Team Pannu',
      color: '#3b82f6',
      emoji: '⚔️',
    },
  });

  const team2 = await prisma.team.create({
    data: {
      name: 'Team Gourav',
      color: '#f97316',
      emoji: '👑',
    },
  });

  await prisma.room.upsert({
    where: { name: 'general' },
    update: {},
    create: { name: 'general' },
  });

  await prisma.room.upsert({
    where: { name: 'team-pannu' },
    update: {},
    create: { name: 'team-pannu' },
  });

  await prisma.room.upsert({
    where: { name: 'team-gourav' },
    update: {},
    create: { name: 'team-gourav' },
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
