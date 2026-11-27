import prisma from "@/lib/prisma";
import { StanTestu } from "@prisma/client";
import { categories, testsForSeed } from "@/data/tests-data";
import createTest from "@/lib/services/test-creator";
import { seedUsers } from "@/lib/services/seed-users";

async function main() {
  const adminId = await seedUsers();


  for (const categoryDef of categories) {
    await prisma.kategoria.upsert({
      where: { KategoriaWartoscTekstowa: categoryDef.name },
      update: { KategoriaOpis: categoryDef.description },
      create: {
        KategoriaWartoscTekstowa: categoryDef.name,
        KategoriaOpis: categoryDef.description,
      },
    });
  }
  console.log("Categories seeded successfully.");

  for (const testDef of testsForSeed) {
    const existingTest = await prisma.test.findFirst({
      where: { Nazwa: testDef.name },
    });

    if (existingTest) {
      console.log(`Test "${testDef.name}" already exists. Skipping.`);
      continue;
    }

    const createdTest = await createTest(testDef, adminId);

    await prisma.test.update({
      where: { TestId: createdTest.TestId },
      data: { Stan: StanTestu.OPUBLIKOWANY },
    });

    console.log(`Test "${testDef.name}" created and published.`);
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });