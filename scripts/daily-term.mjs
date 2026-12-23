// 每日词条：从 data/daily-queue.json 依次取出词条，写入种子词库，
// 并更新 README 的「今日一词」区块。由 GitHub Actions 定时运行。
//
// 每天提交数随机浮动，贴近真实开发节奏：
//   0 个 10% / 1 个 10% / 2-3 个 30% / 4-6 个 25% / 7-8 个 15% / 10-13 个 10%
// 每个词条单独一个提交，提交之间随机间隔几十秒到几分钟。
// DAILY_TERM_COUNT 可固定个数（手动验证用）；DRY_RUN=1 只打印不写文件、不提交。
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const queuePath = join(root, "data/daily-queue.json");
const seedPath = join(root, "packages/api-core/src/seed-data.ts");
const readmePath = join(root, "README.md");
const dryRun = process.env.DRY_RUN === "1";
const inCi = process.env.GITHUB_ACTIONS === "true";

const git = (...args) => execFileSync("git", args, { cwd: root, stdio: "inherit" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const pickCount = () => {
  const fixed = Number(process.env.DAILY_TERM_COUNT);
  if (Number.isInteger(fixed) && fixed >= 0) return fixed;
  const roll = Math.random();
  if (roll < 0.1) return 0;
  if (roll < 0.2) return 1;
  if (roll < 0.5) return randInt(2, 3);
  if (roll < 0.75) return randInt(4, 6);
  if (roll < 0.9) return randInt(7, 8);
  return randInt(10, 13);
};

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

const applyEntry = (entry, rest) => {
  const seed = readFileSync(seedPath, "utf8");
  if (seed.includes(`term: ${JSON.stringify(entry.term)}`)) {
    console.log(`词条 ${entry.term} 已在词库中，仅从队列移除。`);
  } else {
    const marker = "  // __DAILY_TERM_MARKER__";
    if (!seed.includes(marker)) {
      throw new Error("seed-data.ts 中找不到每日词条插入标记");
    }
    writeFileSync(seedPath, seed.replace(marker, `${formatEntry(entry)}\n${marker}`));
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
  if (updated !== readme) writeFileSync(readmePath, updated);
};

const main = async () => {
  const queue = JSON.parse(readFileSync(queuePath, "utf8"));
  if (!Array.isArray(queue) || queue.length === 0) {
    console.log("词条队列已空，跳过。记得往 data/daily-queue.json 补词。");
    return;
  }

  const count = Math.min(pickCount(), queue.length);
  console.log(`今天计划提交 ${count} 个词条（队列共 ${queue.length} 个）。`);
  if (count === 0) {
    console.log("今天休息，不提交。");
    return;
  }
  if (dryRun) {
    console.log("DRY_RUN：将提交", queue.slice(0, count).map((e) => e.term).join(", "));
    return;
  }

  if (inCi) {
    git("config", "user.name", "jimei416");
    git("config", "user.email", "137996808+jimei416@users.noreply.github.com");
  }

  let rest = queue;
  for (let i = 0; i < count; i += 1) {
    const [entry, ...next] = rest;
    rest = next;
    applyEntry(entry, rest);
    if (inCi) {
      git("add", "data/daily-queue.json", "packages/api-core/src/seed-data.ts", "README.md");
      git("commit", "-m", `feat(data): 每日一词 ${entry.term}`);
      if (i < count - 1) await sleep(randInt(20, 150) * 1000);
    }
  }

  // CI 下脚本自己推送；workflow 后续的提交步骤看到无变更会直接跳过。
  if (inCi) git("push");

  if (process.env.GITHUB_OUTPUT) {
    writeFileSync(
      process.env.GITHUB_OUTPUT,
      `term=${queue[count - 1].term}\nremaining=${rest.length}\n`,
      { flag: "a" },
    );
  }
  console.log(`完成，队列还剩 ${rest.length} 个。`);
};

await main();
