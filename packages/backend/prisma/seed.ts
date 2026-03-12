import { Prisma, PrismaClient } from "@prisma/client";
import "dotenv/config";
import process from "node:process";
import { seedPronunciationEntries } from "./seed-data.js";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  for (const entry of seedPronunciationEntries) {
    await prisma.pronunciation.upsert({
      where: { term: entry.term },
      update: {
        ipa: entry.ipa,
        zhApprox: entry.zhApprox,
        breakdown: entry.breakdown as unknown as Prisma.InputJsonValue,
        notes: entry.notes,
        audioUrl: entry.audioUrl,
        aliases: (entry.aliases ?? null) as unknown as Prisma.InputJsonValue,
      },
      create: {
        term: entry.term,
        ipa: entry.ipa,
        zhApprox: entry.zhApprox,
        breakdown: entry.breakdown as unknown as Prisma.InputJsonValue,
        notes: entry.notes,
        audioUrl: entry.audioUrl,
        aliases: (entry.aliases ?? null) as unknown as Prisma.InputJsonValue,
      },
    });
  }

  console.log(`Seeded ${seedPronunciationEntries.length} pronunciation rows.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
