import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Rola, StanTestu } from "@prisma/client";
import { categories, testsForSeed } from "@/data/tests-data";
import createTest from "@/lib/services/test-creator";

async function main() {
  const regularUserPasswordHash = await bcrypt.hash("test1234", 10);
  const adminPasswordHash = await bcrypt.hash("1234test", 10);

  await prisma.uzytkownik.upsert({
    where: { Email: "testemail1@test.com" },
    update: {},
    create: {
      Email: "testemail1@test.com",
      Haslo: regularUserPasswordHash,
    },
  });
  console.log("Standard user created successfully.");

  const admin = await prisma.uzytkownik.upsert({
    where: { Email: "testemail2@test.com" },
    update: {},
    create: {
      Email: "testemail2@test.com",
      Haslo: adminPasswordHash,
      Rola: Rola.ADMIN,
    },
  });
  console.log("Admin user created successfully.");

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

    const createdTest = await createTest(testDef, admin.UzytkownikId);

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