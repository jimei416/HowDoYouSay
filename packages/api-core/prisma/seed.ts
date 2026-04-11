import { Prisma, PrismaClient } from "@prisma/client";
import "dotenv/config";
import process from "node:process";
import { seedPronunciationEntries } from "./seed-data.js";

const prisma = new PrismaClient();

const main = async (): Promise<void> => {
  for (const entry of seedPronunciationEntries) {
    await prisma.pronunciation.upsert({
      where: { term: entry.term },
      update: {
        ipa: entry.ipa,
        zhApprox: entry.zhApprox,
        meaning: entry.meaning,
        breakdown: entry.breakdown as unknown as Prisma.InputJsonValue,
        notes: entry.notes,
        audioUrl: entry.audioUrl,
        aliases: (entry.aliases ?? null) as unknown as Prisma.InputJsonValue,
      } as never,
      create: {
        term: entry.term,
        ipa: entry.ipa,
        zhApprox: entry.zhApprox,
        meaning: entry.meaning,
        breakdown: entry.breakdown as unknown as Prisma.InputJsonValue,
        notes: entry.notes,
        audioUrl: entry.audioUrl,
        aliases: (entry.aliases ?? null) as unknown as Prisma.InputJsonValue,
      } as never,
    });
  }

  console.log(`已写入 ${seedPronunciationEntries.length} 条发音数据。`);
};

main()
  .catch((error) => {
    console.error("种子数据写入失败。", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
