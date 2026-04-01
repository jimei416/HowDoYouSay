import type { PronunciationEntry } from "./types.js";

export const seedPronunciationEntries: PronunciationEntry[] = [
  {
    term: "TypeScript",
    ipa: "/ˈtaɪpˌskrɪpt/",
    zhApprox: "泰普-斯可瑞普特",
    breakdown: ["Type: /taɪp/", "Script: /skrɪpt/"],
    notes: "重音在 Type 上，Script 部分要短促。",
    aliases: ["ts"],
  },
  {
    term: "Kubernetes",
    ipa: "/ˌkuːbərˈnetɪs/",
    zhApprox: "库-伯-内-提斯",
    breakdown: ["Ku: /kuː/", "ber: /bər/", "ne: /ne/", "tis: /tɪs/"],
    notes: "主重音在 ne，结尾通常读成短促的 tis。",
    aliases: ["k8s"],
  },
  {
    term: "Git",
    ipa: "/ɡɪt/",
    zhApprox: "给特",
    breakdown: ["Git: /ɡɪt/"],
    notes: "不是 /dʒɪt/，首音是浊软腭音 /ɡ/。",
  },
  {
    term: "Node.js",
    ipa: "/noʊd dʒeɪ es/",
    zhApprox: "诺德-JS",
    breakdown: ["Node: /noʊd/", "J: /dʒeɪ/", "S: /es/"],
    aliases: ["nodejs", "node"],
  },
  {
    term: "Hono",
    ipa: "/ˈhoʊnoʊ/",
    zhApprox: "霍诺",
    breakdown: ["Ho: /hoʊ/", "no: /noʊ/"],
    notes: "两个音节都比较清晰，首音节略重。",
  },
  {
    term: "SQL",
    ipa: "/ˌes kjuː ˈel/ 或 /ˈsiːkwəl/",
    zhApprox: "艾斯-Q-艾勒 / 西扣",
    breakdown: ["S: /es/", "Q: /kjuː/", "L: /el/", "sequel: /ˈsiːkwəl/"],
    notes: "两种读法都被广泛接受。",
    aliases: ["sequel"],
  },
  {
    term: "Nginx",
    ipa: "/ˌendʒɪnˈeks/",
    zhApprox: "恩金艾克斯",
    breakdown: ["N: /en/", "gin: /dʒɪn/", "x: /eks/"],
    notes: "常见官方读法接近 engine-x。",
    aliases: ["engine x", "nginx"],
  },
];
