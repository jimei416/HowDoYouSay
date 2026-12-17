# 贡献指南

感谢你愿意帮 HowDoYouSay 扩充词库！最简单的贡献方式就是新增一个技术名词词条。

## 新增一个词条

词条数据在 [`packages/api-core/src/seed-data.ts`](packages/api-core/src/seed-data.ts)，每条长这样：

```ts
{
  term: "Kubernetes",
  ipa: "/ˌkuːbərˈnetɪs/",
  zhApprox: "库-伯-内-提斯",
  meaning: "Kubernetes 是用于自动化部署、扩缩容和管理容器化应用的开源编排平台。",
  breakdown: ["Ku: /kuː/", "ber: /bər/", "ne: /ne/", "tis: /tɪs/"],
  notes: "主重音在 ne，结尾通常读成短促的 tis。",
  aliases: ["k8s"],
},
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `term` | 是 | 技术名词本身，保持官方大小写 |
| `ipa` | 是 | 国际音标，美式读音优先 |
| `zhApprox` | 是 | 中文近似读音，用连字符分音节 |
| `meaning` | 否 | 一两句话解释这个词是什么 |
| `breakdown` | 是 | 按音节拆分，每段 `音节: /音标/` |
| `notes` | 否 | 易读错的点、重音位置、官方读法等 |
| `aliases` | 否 | 别名、缩写、小写形式，方便搜索命中 |

## 每日一词队列

仓库每天会自动从 [`data/daily-queue.json`](data/daily-queue.json) 取一个词条加入词库（见 `.github/workflows/daily-term.yml`）。你也可以把想加的词按同样格式追加到这个队列文件里，排队等它自动入库；想立刻生效就直接改 `seed-data.ts`。

## 提 PR 前

1. 确认词条没有和现有词库重复（搜一下 `term`）。
2. 音标请核对可靠来源（官方文档、词典），不要凭感觉写。
3. 本地能跑的话执行 `pnpm build` 确认没有类型错误。
4. 提交信息建议用 `feat(data): 新增词条 Xxx`。

## 其他贡献

- 修 bug、优化 UI、补文档都欢迎，先开 Issue 聊聊思路更好。
- 项目结构和开发约定见根目录 [`AGENTS.md`](AGENTS.md) 与各子目录的 README。
