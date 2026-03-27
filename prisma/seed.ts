import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@lernen.local' },
    update: {},
    create: {
      id: 'seed-admin',
      email: 'admin@lernen.local',
      name: 'Admin',
      role: 'ADMIN',
      active: true,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@lernen.local' },
    update: {},
    create: {
      email: 'user@lernen.local',
      name: 'Test User',
      role: 'USER',
      active: true,
    },
  });

  const langs = [
    ['de', 'Deutsch'],
    ['en', 'English'],
    ['pl', 'Polski'],
    ['cs', 'Čeština'],
    ['fr', 'Français'],
    ['es', 'Español'],
  ] as const;

  for (const [code, label] of langs) {
    await prisma.language.upsert({
      where: { code },
      update: { label, active: true },
      create: { code, label, active: true },
    });
  }

  const training = await prisma.training.upsert({
    where: { key: 'onboarding-safety' },
    update: {},
    create: {
      key: 'onboarding-safety',
      title: 'Sicherheitsunterweisung',
      description: 'Grundlagen für Sicherheit und Verhalten.',
      createdById: admin.id,
      questionsPerSection: 3,
      minPassRatePercent: 80,
      maxRetryAttempts: 3,
      randomizeQuestions: true,
    },
  });

  await prisma.trainingAssignment.upsert({
    where: { trainingId_userId: { trainingId: training.id, userId: user.id } },
    update: {},
    create: { trainingId: training.id, userId: user.id },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
