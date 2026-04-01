import { PrismaClient } from "@prisma/client";
import "dotenv/config";

declare global {
  var __howDoYouSayPrisma__: PrismaClient | undefined;
}

const createPrismaClient = (): PrismaClient => new PrismaClient();

export const prisma =
  globalThis.__howDoYouSayPrisma__ ?? createPrismaClient();

if (!globalThis.__howDoYouSayPrisma__) {
  globalThis.__howDoYouSayPrisma__ = prisma;
}
