// 每日一词：从 data/daily-queue.json 取出队首词条，写入种子词库，
// 并更新 README 的「今日一词」区块。由 GitHub Actions 定时运行。
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const queuePath = join(root, "data/daily-queue.json");
const seedPath = join(root, "packages/api-core/src/seed-data.ts");
const readmePath = join(root, "README.md");

const formatEntry = (entry) => {
  const lines = [
    "  {",
    `    term: ${JSON.stringify(entry.term)},`,
    `    ipa: ${JSON.stringify(entry.ipa)},`,
    `    zhApprox: ${JSON.stringify(entry.zhApprox)},`,
  ];
  if (entry.meaning) {
    lines.push(`    meaning:\n      ${JSON.stringify(entry.meaning)},`);
  }
  lines.push(
    `    breakdown: [${entry.breakdown.map((part) => JSON.stringify(part)).join(", ")}],`,
  );
  if (entry.notes) {
    lines.push(`    notes: ${JSON.stringify(entry.notes)},`);
  }
  if (entry.aliases?.length) {
    lines.push(
      `    aliases: [${entry.aliases.map((alias) => JSON.stringify(alias)).join(", ")}],`,
    );
  }
  lines.push("  },");
  return lines.join("\n");
};

const main = () => {
  const queue = JSON.parse(readFileSync(queuePath, "utf8"));
  if (!Array.isArray(queue) || queue.length === 0) {
    console.log("每日词条队列已空，跳过。记得往 data/daily-queue.json 补词。");
    return;
  }

  const [entry, ...rest] = queue;
  const seed = readFileSync(seedPath, "utf8");
  if (seed.includes(`term: ${JSON.stringify(entry.term)}`)) {
    console.log(`词条 ${entry.term} 已在词库中，仅从队列移除。`);
  } else {
    const marker = "  // __DAILY_TERM_MARKER__";
    if (!seed.includes(marker)) {
      throw new Error("seed-data.ts 中找不到每日词条插入标记");
    }
    writeFileSync(
      seedPath,
      seed.replace(marker, `${formatEntry(entry)}\n${marker}`),
    );
    console.log(`已把 ${entry.term} 写入种子词库。`);
  }

  writeFileSync(queuePath, `${JSON.stringify(rest, null, 2)}\n`);

  const readme = readFileSync(readmePath, "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const block = [
    "<!-- DAILY_TERM:START -->",
    `> **${entry.term}** ${entry.ipa} · ${entry.zhApprox}`,
    ">",
    `> ${entry.meaning ?? ""}`,
    ">",
    `> _更新于 ${today}，词库持续扩充中。_`,
    "<!-- DAILY_TERM:END -->",
  ].join("\n");
  const updated = readme.replace(
    /<!-- DAILY_TERM:START -->[\s\S]*?<!-- DAILY_TERM:END -->/,
    block,
  );
  if (updated !== readme) {
    writeFileSync(readmePath, updated);
    console.log("已更新 README 今日一词。");
  }

  // 供 workflow 生成提交信息
  if (process.env.GITHUB_OUTPUT) {
    writeFileSync(
      process.env.GITHUB_OUTPUT,
      `term=${entry.term}\nremaining=${rest.length}\n`,
      { flag: "a" },
    );
  }
};

main();
