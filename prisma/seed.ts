import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Rola } from "@prisma/client"; 

async function main() {
  const passwordHash1 = await bcrypt.hash("test1234", 10);
  const passwordHash2 = await bcrypt.hash("1234test", 10);

  await prisma.uzytkownik.upsert({
    where: { Email: "testemail1@test.com" },
    update: {},
    create: {
      Email: "testemail1@test.com",
      Haslo: passwordHash1,
    },
  });

  await prisma.uzytkownik.upsert({
    where: { Email: "testemail2@test.com" },
    update: {},
    create: {
      Email: "testemail2@test.com",
      Haslo: passwordHash2,
      Rola: Rola.ADMIN, 
    },
  });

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