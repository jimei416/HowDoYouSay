# HowDoYouSay

HowDoYouSay 是一个面向技术名词的发音查询项目，当前采用前后端分离的 Monorepo 结构：

- `packages/backend`：基于 Hono、Prisma、Neon PostgreSQL、Upstash Redis 的后端 API
- `packages/frontend`：基于 React、React Router、Vite、Tailwind CSS 的前端应用

后端 API 当前支持：

- 术语发音查询
- AI 发音生成与流式返回
- 热门词条统计
- 健康检查与就绪检查

## 技术栈

- 前端：React 19、React Router、Vite、Tailwind CSS
- 后端：Hono、Prisma、OpenAI SDK
- 数据库：Neon PostgreSQL
- 缓存与热词统计：Upstash Redis

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置后端环境变量

在 `packages/backend` 目录下创建 `.env`，可参考 [packages/backend/.env.example](D:/Project/HowDoYouSay/packages/backend/.env.example)：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
REDIS_URL="rediss://default:<upstash_password>@<upstash_host>:6379"
PORT=3000
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
OPENAI_BASE_URL="https://www.openll.top/v1"
```

说明：

- `DATABASE_URL` 使用 Neon 提供的 pooled connection string，保留 `sslmode=require`，并建议带上 `pgbouncer=true`
- `DIRECT_URL` 使用 Neon 提供的 direct connection string，供 Prisma migration 使用
- `REDIS_URL` 使用 Upstash 提供的 `rediss://` 连接串
- `OPENAI_API_KEY`、`OPENAI_MODEL`、`OPENAI_BASE_URL` 按你的模型服务配置填写

### 3. 初始化数据库

首次接入新的 Neon 数据库时执行：

```bash
pnpm prisma:generate
pnpm db:setup
```

其中 `pnpm db:setup` 的实际流程是：

```bash
pnpm prisma:generate
pnpm prisma:migrate:deploy
pnpm prisma:seed
```

如果只想单独部署迁移，可使用：

```bash
pnpm prisma:migrate:deploy
```

### 4. 启动服务

启动后端：

```bash
pnpm dev
```

启动前端：

```bash
pnpm dev:frontend
```

默认地址：

- 后端：`http://localhost:3000`
- 前端：`http://localhost:5173`

## 常用命令

```bash
pnpm dev:backend
pnpm dev:frontend
pnpm build:backend
pnpm build:frontend
pnpm preview:frontend
pnpm prisma:generate
pnpm prisma:migrate:deploy
pnpm db:setup
```

## 云服务配置说明

### Neon PostgreSQL

在 Neon 控制台中你至少会拿到两条连接串：

- Pooled connection string：填写到 `DATABASE_URL`
- Direct connection string：填写到 `DIRECT_URL`

推荐做法：

- `DATABASE_URL` 用于应用运行时查询
- `DIRECT_URL` 用于 `prisma migrate`，避免走连接池时出现迁移限制
- 连接串中保留 `sslmode=require`

### Upstash Redis

在 Upstash 控制台创建 Redis 实例后，复制 `Redis URL` 或标准 `rediss://` 连接串并填写到 `REDIS_URL`。

推荐做法：

- 使用 TLS 连接，也就是 `rediss://`
- 保持密码在 URL 中，不要拆成额外字段
- 本项目当前通过 `ioredis` 直连 Upstash，用于热门词条排序与热度写入

## API

### `GET /api/pronunciations`

- 不带 `q` 参数：返回全部词条
- 带 `q` 参数：按术语、别名、IPA、中文近似读音、拆解内容模糊匹配

示例：

```bash
curl "http://localhost:3000/api/pronunciations?q=typescript"
```

### `GET /api/pronunciations/stream`

按 SSE 流式返回 AI 发音生成过程与最终结果。

### `GET /api/hot-terms`

获取近期热门词条：

- `limit`：可选，范围 `1-50`，默认 `10`

示例：

```bash
curl "http://localhost:3000/api/hot-terms?limit=10"
```

### `POST /api/hot-terms/event`

上报词条行为事件：

- `term`：词条文本
- `eventType`：`search | click | expose | play`

示例：

```bash
curl -X POST "http://localhost:3000/api/hot-terms/event" \
  -H "Content-Type: application/json" \
  -d '{"term":"TypeScript","eventType":"click"}'
```

### `GET /healthz`

基础健康检查。

### `GET /readyz`

服务就绪检查，会同时验证：

- Neon PostgreSQL 连接
- Upstash Redis 连接

## 目录说明

- [packages/backend/src/index.ts](D:/Project/HowDoYouSay/packages/backend/src/index.ts)：后端服务入口与路由注册
- [packages/backend/prisma/schema.prisma](D:/Project/HowDoYouSay/packages/backend/prisma/schema.prisma)：Prisma 数据结构定义
- [packages/frontend/src/app/router.tsx](D:/Project/HowDoYouSay/packages/frontend/src/app/router.tsx)：前端路由入口

## 当前约定

- 不再使用 Docker 启动本地 PostgreSQL 和 Redis
- 后端默认面向 Neon 与 Upstash 云服务运行
- 修改接口或数据结构时，需要同步保持前后端契约一致
