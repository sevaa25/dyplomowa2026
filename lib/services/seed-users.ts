import bcrypt from "bcryptjs";
import prisma from "../prisma";
import { Rola } from "@prisma/client";

export async function seedUsers(): Promise<string>{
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

  await prisma.uzytkownik.upsert({
    where: { Email: "erik@test.com" },
    update: {},
    create: {
      Email: "erik@test.com",
      Haslo: regularUserPasswordHash,
      Rola: Rola.ADMIN,
    },
  });

  await prisma.uzytkownik.upsert({
    where: { Email: "artem@test.com" },
    update: {},
    create: {
      Email: "artem@test.com",
      Haslo: regularUserPasswordHash,
      Rola: Rola.ADMIN,
    },
  });

  await prisma.uzytkownik.upsert({
    where: { Email: "danya@test.com" },
    update: {},
    create: {
      Email: "danya@test.com",
      Haslo: regularUserPasswordHash,
      Rola: Rola.ADMIN,
    },
  });

  return admin.UzytkownikId;
}