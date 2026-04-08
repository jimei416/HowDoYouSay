# HowDoYouSay

技术名词发音查询项目，使用 Cloudflare Workers Monorepo。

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

数据库环境变量写在 `packages/api-core/.env`：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
```

初始化数据库：

```bash
pnpm db:setup
```

本地环境变量：

- `apps/api-edge/.dev.vars`：后端 Worker 本地配置
- `apps/web/.dev.vars`：仅 `wrangler dev` 调试 Web Worker 时使用
- `pnpm dev:web` 实际走 Vite，本地 API 代理目标由 [apps/web/vite.config.ts](D:/Project/HowDoYouSay/apps/web/vite.config.ts) 控制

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

Web 运行时配置写在 [apps/web/wrangler.toml](D:/Project/HowDoYouSay/apps/web/wrangler.toml)：

- `run_worker_first = true`
- `API_EDGE`：Service Binding，直连 `howdoyousay-api-edge`
- `API_ORIGIN`：回退上游地址

修改 `apps/web/wrangler.toml` 后，需要重新执行 `pnpm deploy:web`。

`apps/api-edge` 当前默认使用智谱 `glm-4.7-flash`，非敏感变量可写在 [apps/api-edge/wrangler.toml](D:/Project/HowDoYouSay/apps/api-edge/wrangler.toml)：

- `AI_PROVIDER`
- `AI_BASE_URL`
- `AI_MODEL`

如需兼容历史配置，也可继续使用 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL`，但新接入优先推荐 `AI_*` 命名。

## GitHub Actions 自动发版

仓库已包含工作流文件 [`.github/workflows/deploy.yml`](D:/Project/HowDoYouSay/.github/workflows/deploy.yml)。

- 触发方式：`push` 到 `main` 分支，或在 GitHub Actions 页面手动执行 `Run workflow`
- 发布顺序：先部署 `apps/api-edge`，成功后再部署 `apps/web`
- 并发策略：同一分支重复触发时，会自动取消仍在执行中的旧部署任务

### GitHub 仓库 Secrets

在 GitHub 仓库中进入 `Settings -> Secrets and variables -> Actions -> Repository secrets`，新增以下两个 Secret：

- `CLOUDFLARE_API_TOKEN`：用于 GitHub Actions 调用 `wrangler deploy`
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 账户 ID

### Cloudflare Worker Secrets

GitHub Actions 只负责触发部署。API Worker 运行时依赖的敏感配置仍然保存在 Cloudflare Worker 自己的 Secret 中，不放在 GitHub Actions Secrets 里：

- `DATABASE_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`

这些值需要先在 `apps/api-edge` 对应的 Worker 上配置完成，再触发自动发版。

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

## 文档

- [apps/web/README.md](D:/Project/HowDoYouSay/apps/web/README.md)
- [apps/api-edge/README.md](D:/Project/HowDoYouSay/apps/api-edge/README.md)
- [packages/api-core/README.md](D:/Project/HowDoYouSay/packages/api-core/README.md)
