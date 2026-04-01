# HowDoYouSay

HowDoYouSay 是一个面向技术名词的发音查询项目，现已重构为适合部署到 Cloudflare Workers 的 Monorepo：

- `apps/web`：前端页面 Worker，负责静态资源分发与 SPA 路由回退
- `apps/api-edge`：后端 API Worker，负责 HTTP、SSE、CORS 与边缘接入
- `packages/api-core`：共享核心包，不单独部署，负责 Prisma 结构管理与 Workers 兼容业务逻辑

## 当前架构

### `apps/web`

- React 19
- React Router
- Vite
- Tailwind CSS
- Cloudflare Workers Assets

### `apps/api-edge`

- Hono
- Cloudflare Workers
- SSE

### `packages/api-core`

- Prisma schema / migrations / seed
- Neon Serverless Driver
- Upstash Redis REST
- OpenAI SDK
- Zod

## 为什么这样拆

这次改造的目标是：

- 前后端都可以直接部署到 Cloudflare Workers
- 不再依赖 Node 专用服务入口
- 继续保留 Prisma 进行数据结构管理
- 避免把 Prisma Node 运行时和 `ioredis` 直接塞进 Workers

所以现在的策略是：

- Prisma 只负责 schema、迁移和 seed
- Workers 运行时访问 PostgreSQL 改为 Neon Serverless Driver
- Workers 运行时访问 Redis 改为 Upstash REST

## 本地开发

### 1. 安装依赖

```bash
pnpm install
```

如果 `pnpm install` 提示忽略了 `@prisma/client`、`prisma` 或 `workerd` 的 build scripts，请先执行：

```bash
pnpm approve-builds
```

然后重新运行 `pnpm install`。

### 2. 配置数据库与 Redis

数据库结构管理使用 `packages/api-core/prisma/schema.prisma`，需要在 `packages/api-core/.env` 中配置：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
```

说明：

- `DATABASE_URL` 使用 Neon 的 pooled connection string
- `DIRECT_URL` 使用 Neon 的 direct connection string

### 3. 初始化数据库

```bash
pnpm db:setup
```

这会执行：

```bash
pnpm prisma:generate
pnpm prisma:migrate:deploy
pnpm prisma:seed
```

### 4. 配置本地 Worker 环境变量

后端 Worker 在 `apps/api-edge/.dev.vars` 中配置，参考 [apps/api-edge/.dev.vars.example](D:/Project/HowDoYouSay/apps/api-edge/.dev.vars.example)：

```env
DATABASE_URL=""
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""
OPENAI_API_KEY=""
OPENAI_BASE_URL=""
OPENAI_MODEL="gpt-5.4-mini"
CORS_ALLOW_ORIGIN="http://localhost:5178"
```

前端 Worker 在 `apps/web/.dev.vars` 中配置，参考 [apps/web/.dev.vars.example](D:/Project/HowDoYouSay/apps/web/.dev.vars.example)：

```env
API_ORIGIN="http://127.0.0.1:8787"
```

### 5. 启动本地开发

启动 API Worker：

```bash
pnpm dev:api-edge
```

启动前端：

```bash
pnpm dev:web
```

默认本地地址：

- API Worker：`http://127.0.0.1:8787`
- Web：`http://localhost:5178`

## Cloudflare 部署流程

### 1. 部署前准备

你需要先准备好：

- 一个 Cloudflare 账号
- 一个 Neon PostgreSQL 实例
- 一个 Upstash Redis 实例
- 可用的 OpenAI API Key 或兼容服务
- 本机已登录 Wrangler：`wrangler login`

### 2. 初始化数据库

在部署前，先确保数据库结构已经建好：

```bash
pnpm db:setup
```

### 3. 配置 `apps/api-edge` 的 Cloudflare Secrets

进入 `apps/api-edge` 目录，写入以下 secret：

```bash
wrangler secret put DATABASE_URL
wrangler secret put UPSTASH_REDIS_REST_URL
wrangler secret put UPSTASH_REDIS_REST_TOKEN
wrangler secret put OPENAI_API_KEY
wrangler secret put OPENAI_BASE_URL
```

非敏感变量可在 [wrangler.toml](D:/Project/HowDoYouSay/apps/api-edge/wrangler.toml) 中配置：

- `OPENAI_MODEL`
- `CORS_ALLOW_ORIGIN`

### 4. 部署 API Worker

```bash
pnpm deploy:api-edge
```

部署完成后记下生成的 Workers 域名，例如：

```text
https://howdoyousay-api-edge.<your-subdomain>.workers.dev
```

### 5. 配置 `apps/web` 的运行时 API 地址

编辑 [apps/web/wrangler.toml](D:/Project/HowDoYouSay/apps/web/wrangler.toml) 中的 `API_ORIGIN`，
把它改成上一步部署出来的 API 域名，例如：

```toml
[vars]
API_ORIGIN = "https://howdoyousay-api-edge.<your-subdomain>.workers.dev"
```

### 6. 部署前端 Worker

```bash
pnpm deploy:web
```

前端会先执行 `vite build`，然后由 Cloudflare Workers Assets 分发静态资源，并通过 Worker 入口处理：

- SPA 路由刷新回退
- `/api`、`/healthz`、`/readyz` 到 `apps/api-edge` 的反向代理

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

## 环境变量梳理

### `packages/api-core/.env`

只用于 Prisma CLI 与 seed：

- `DATABASE_URL`
- `DIRECT_URL`

### `apps/api-edge/.dev.vars` 或 Cloudflare Secrets

- `DATABASE_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`
- `CORS_ALLOW_ORIGIN`

### `apps/web/.dev.vars` 或 `apps/web/wrangler.toml`

- `API_ORIGIN`

## 项目文档

- [apps/web/README.md](D:/Project/HowDoYouSay/apps/web/README.md)
- [apps/api-edge/README.md](D:/Project/HowDoYouSay/apps/api-edge/README.md)
- [packages/api-core/README.md](D:/Project/HowDoYouSay/packages/api-core/README.md)
