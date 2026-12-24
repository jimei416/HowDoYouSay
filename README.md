# HowDoYouSay

**技术名词，到底怎么读？** 输入任意技术术语，立刻拿到音标、中文近似读音、音节拆分和释义。

> How do you pronounce that tech term? Look it up and get IPA, a Chinese-friendly approximation, syllable breakdown and meaning in one place.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020.svg)](https://workers.cloudflare.com/)
[![Daily Term](https://github.com/jimei416/HowDoYouSay/actions/workflows/daily-term.yml/badge.svg)](https://github.com/jimei416/HowDoYouSay/actions/workflows/daily-term.yml)

## 今日一词

<!-- DAILY_TERM:START -->
> **PostgreSQL** /ˈpoʊstɡrɛs ˌkjuː ˈel/ · 坡斯特-格瑞斯-Q-L
>
> 功能强大的开源关系型数据库，常简称为 Postgres。
>
> _更新于 2026-12-24，词库持续扩充中。_
<!-- DAILY_TERM:END -->

## 功能

- **术语发音查询**：音标（IPA）、中文近似读音、音节拆分、易错点提示
- **AI 兜底生成**：词库没有的词由 AI 实时生成发音解析，流式返回并自动入库
- **热门词条**：按查询热度展示大家都在查什么
- **别名搜索**：搜 `k8s` 能找到 Kubernetes，搜 `ts` 能找到 TypeScript
- **每日一词**：GitHub Actions 每天自动往词库新增一个技术名词

## 架构

Cloudflare Workers Monorepo，前后端分离：

```mermaid
flowchart LR
  U[用户] --> W[apps/web<br/>前端 Worker]
  W -->|Service Binding /api| A[apps/api-edge<br/>API Worker]
  A --> C[packages/api-core<br/>共享核心包]
  C --> DB[(PostgreSQL<br/>Prisma)]
  C --> R[(Redis<br/>Upstash)]
  C --> AI[AI 服务<br/>发音生成]
```

- `apps/web`：前端 Worker，负责页面、静态资源和 `/api` 代理
- `apps/api-edge`：API Worker，负责 HTTP、SSE 和接口入口
- `packages/api-core`：共享后端核心包，负责数据访问和业务逻辑

## 本地开发

安装依赖：

```bash
pnpm install
```

如果安装时提示 Prisma 或 `workerd` 的 build scripts 被拦截，先执行：

```bash
pnpm approve-builds
```

数据库环境变量写在 `packages/api-core/.env`（参考 `.env.example`，切勿把真实密钥提交到仓库）：

```env
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"
DIRECT_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require&connect_timeout=15"
```

初始化数据库：

```bash
pnpm db:setup
```

本地环境变量：

- `apps/api-edge/.dev.vars`：后端 Worker 本地配置（参考 `.dev.vars.example`）
- `apps/web/.dev.vars`：仅 `wrangler dev` 调试 Web Worker 时使用
- `pnpm dev:web` 实际走 Vite，本地 API 代理目标由 [apps/web/vite.config.ts](apps/web/vite.config.ts) 控制

启动开发：

```bash
pnpm dev:api-edge
pnpm dev:web
```

默认地址：

- API：`http://127.0.0.1:8787`
- Web：`http://localhost:5178`

## 部署

先部署 API：

```bash
pnpm deploy:api-edge
```

`apps/api-edge` 的敏感配置使用 Wrangler Secret：

```bash
pnpm -C apps/api-edge exec wrangler secret put DATABASE_URL
pnpm -C apps/api-edge exec wrangler secret put UPSTASH_REDIS_REST_URL
pnpm -C apps/api-edge exec wrangler secret put UPSTASH_REDIS_REST_TOKEN
pnpm -C apps/api-edge exec wrangler secret put AI_API_KEY
```

再部署 Web：

```bash
pnpm deploy:web
```

Web 运行时配置写在 [apps/web/wrangler.toml](apps/web/wrangler.toml)：

- `run_worker_first = true`
- `API_EDGE`：Service Binding，直连 `howdoyousay-api-edge`
- `API_ORIGIN`：回退上游地址

修改 `apps/web/wrangler.toml` 后，需要重新执行 `pnpm deploy:web`。

`apps/api-edge` 当前默认使用 NVIDIA `moonshotai/kimi-k2-instruct`，非敏感变量可写在 [apps/api-edge/wrangler.toml](apps/api-edge/wrangler.toml)：

- `AI_PROVIDER`
- `AI_BASE_URL`
- `AI_MODEL`

## GitHub Actions

仓库包含两个工作流：

- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：`push` 到 `main` 或手动触发时，先部署 `apps/api-edge`，成功后再部署 `apps/web`；同一分支重复触发会自动取消旧部署。需要在仓库 Secrets 中配置 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`。
- [`.github/workflows/daily-term.yml`](.github/workflows/daily-term.yml)：每天北京时间 10:00 从 [`data/daily-queue.json`](data/daily-queue.json) 取一个词条加入词库并更新本页「今日一词」。

API Worker 运行时依赖的敏感配置保存在 Cloudflare Worker 自己的 Secret 中，不放在 GitHub Actions Secrets 里：`DATABASE_URL`、`UPSTASH_REDIS_REST_URL`、`UPSTASH_REDIS_REST_TOKEN`、`AI_API_KEY`。

## 常用命令

```bash
pnpm dev:web
pnpm dev:api-edge
pnpm build
pnpm deploy:web
pnpm deploy:api-edge
pnpm prisma:generate
pnpm prisma:migrate:deploy
pnpm prisma:seed
pnpm db:setup
```

## 参与贡献

想加一个你总读错的技术名词？看 [CONTRIBUTING.md](CONTRIBUTING.md)，加词条是最简单的贡献方式。

## 文档

- [apps/web/README.md](apps/web/README.md)
- [apps/api-edge/README.md](apps/api-edge/README.md)
- [packages/api-core/README.md](packages/api-core/README.md)

## License

[MIT](LICENSE)
