import prisma from "@/lib/prisma";
import Image from "next/image";

export default async function Home() {
  const test = await prisma.test.findMany();
  return (
    <>
      
    </>
  );
}
