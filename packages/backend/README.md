# Backend 结构说明

## 定位

`packages/backend` 是 HowDoYouSay 的后端服务，负责：

- 术语查询
- AI 发音生成
- 热词统计
- 数据持久化
- 健康检查与就绪检查

当前后端默认接入：

- Neon PostgreSQL
- Upstash Redis

## 技术栈

- Hono
- Prisma
- PostgreSQL
- Redis
- OpenAI SDK
- TypeScript

## 目录结构

- `src/index.ts`：服务入口与路由注册
- `src/lib/request-schemas.ts`：请求参数校验
- `src/lib/pronunciation-repository.ts`：发音数据查询与存储
- `src/lib/ai-pronunciation-service.ts`：AI 发音生成逻辑
- `src/lib/hot-terms-service.ts`：热门词统计逻辑
- `src/lib/prisma.ts`：Prisma 客户端
- `src/lib/redis.ts`：Redis 客户端与连接管理
- `src/data/pronunciations.ts`：本地示例数据与查询逻辑
- `prisma/schema.prisma`：数据库结构定义
- `prisma/seed.ts`：种子脚本入口
- `prisma/seed-data.ts`：种子数据内容

## 环境变量

在 `packages/backend/.env` 中配置以下变量：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
REDIS_URL="rediss://default:<upstash_password>@<upstash_host>:6379"
PORT=3000
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
OPENAI_BASE_URL="https://www.openll.top/v1"
```

字段说明：

- `DATABASE_URL`：Neon 连接池地址，供应用运行时使用
- `DIRECT_URL`：Neon 直连地址，供 Prisma migration 使用
- `REDIS_URL`：Upstash Redis 的 TLS 连接串
- `PORT`：后端监听端口
- `OPENAI_*`：模型服务配置

## Neon 配置方式

在 Neon 控制台中完成以下操作：

1. 创建 Project 和数据库
2. 打开连接信息页
3. 复制 pooled connection string 到 `DATABASE_URL`
4. 复制 direct connection string 到 `DIRECT_URL`

注意事项：

- 两条连接串都建议保留 `sslmode=require`
- `DATABASE_URL` 建议保留 `pgbouncer=true`
- `DIRECT_URL` 不要加 `pgbouncer=true`

## Upstash 配置方式

在 Upstash 控制台中完成以下操作：

1. 创建 Redis Database
2. 进入详情页
3. 复制 `rediss://` 连接串
4. 写入 `REDIS_URL`

注意事项：

- 优先使用 `rediss://`，不要改成明文 `redis://`
- 连接串里通常已经包含用户名、密码和主机，直接整体复制即可

## 常用命令

安装依赖后，常用命令如下：

```bash
pnpm dev
pnpm build
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:migrate:deploy
pnpm prisma:seed
pnpm db:setup
```

命令说明：

- `pnpm dev`：本地启动后端开发服务
- `pnpm build`：编译 TypeScript
- `pnpm prisma:generate`：生成 Prisma Client
- `pnpm prisma:migrate`：在开发环境创建并执行迁移
- `pnpm prisma:migrate:deploy`：在已有迁移文件的前提下部署迁移
- `pnpm prisma:seed`：向数据库写入种子数据
- `pnpm db:setup`：执行 generate、migrate deploy、seed

推荐初始化顺序：

```bash
pnpm prisma:generate
pnpm prisma:migrate:deploy
pnpm prisma:seed
```

## 维护规则

- 路由定义统一收敛到 `src/index.ts`
- 输入校验优先维护在 `src/lib/request-schemas.ts`
- 可复用业务逻辑优先放在 `src/lib`
- 数据持久化优先通过 Prisma 与 repository 模块处理
- Redis 访问统一放在独立服务模块中
- 涉及接口响应变更时，同步更新前端调用和类型定义
- 函数写法优先使用 `const`
- 面向用户的提示文案优先使用中文

## 当前运行约定

- 不再依赖 Docker 启动本地 PostgreSQL 与 Redis
- `GET /readyz` 会检查 Neon 与 Upstash 是否可用
- 如果缺少 `REDIS_URL`，服务会在启动阶段直接报错，避免误连本地实例
