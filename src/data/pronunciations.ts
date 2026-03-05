export type PronunciationEntry = {
  term: string;
  ipa: string;
  zhApprox: string;
  breakdown: string[];
  notes?: string;
  audioUrl?: string;
  aliases?: string[];
};

export const pronunciationEntries: PronunciationEntry[] = [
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
    zhApprox: "库-伯-涅-提斯",
    breakdown: ["Ku: /kuː/", "ber: /bər/", "ne: /ne/", "tis: /tɪs/"],
    notes: "主重音在 ne，常见误读是把结尾读成长音。",
    aliases: ["k8s"],
  },
  {
    term: "Git",
    ipa: "/ɡɪt/",
    zhApprox: "给特（短促）",
    breakdown: ["Git: /ɡɪt/"],
    notes: "不是 /dʒɪt/，首音是浊辅音 /ɡ/。",
  },
  {
    term: "Node.js",
    ipa: "/noʊd dʒeɪ es/",
    zhApprox: "诺德-杰-艾斯",
    breakdown: ["Node: /noʊd/", "J: /dʒeɪ/", "S: /es/"],
    aliases: ["nodejs", "node"],
  },
  {
    term: "Hono",
    ipa: "/ˈhoʊnoʊ/",
    zhApprox: "后-诺",
    breakdown: ["Ho: /hoʊ/", "no: /noʊ/"],
    notes: "两个音节都较清晰，首音节略重。",
  },
  {
    term: "SQL",
    ipa: "/ˌes kjuː ˈel/ 或 /ˈsiːkwəl/",
    zhApprox: "艾斯-Q-艾勒 / 西口",
    breakdown: ["S: /es/", "Q: /kjuː/", "L: /el/", "或 sequel: /ˈsiːkwəl/"],
    notes: "两种读法都被广泛接受。",
    aliases: ["sequel"],
  },
  {
    term: "Nginx",
    ipa: "/ˌendʒɪnˈeks/",
    zhApprox: "恩-金-艾克斯",
    breakdown: ["N: /en/", "gin: /dʒɪn/", "x: /eks/"],
    notes: "常见官方读法接近 engine-x。",
    aliases: ["engine x", "nginx"],
  },
];

export function searchPronunciations(query: string): PronunciationEntry[] {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return [];
  }

  return pronunciationEntries.filter((entry) => {
    const candidateFields = [
      entry.term,
      entry.ipa,
      entry.zhApprox,
      ...(entry.aliases ?? []),
      ...entry.breakdown,
    ];

    return candidateFields.some((field) =>
      normalizeText(field).includes(normalizedQuery),
    );
  });
}

function normalizeText(input: string): string {
  return input.trim().toLowerCase();
}
