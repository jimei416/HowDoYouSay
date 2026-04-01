# API Core 结构说明

## 定位

`packages/api-core` 是 HowDoYouSay 的共享后端核心包，不单独部署。

它负责：

- 维护 Prisma schema、迁移与 seed
- 定义共享类型与请求校验
- 提供 Workers 兼容的数据访问与业务服务
- 为 `apps/api-edge` 提供可复用的核心逻辑

## 当前实现策略

- 数据库结构管理：继续使用 Prisma
- Workers 运行时查询：使用 Neon Serverless Driver
- Redis 运行时访问：使用 Upstash REST 客户端
- AI 发音生成：使用 OpenAI SDK

## 目录

- `src/types.ts`：共享类型定义
- `src/request-schemas.ts`：请求参数校验
- `src/services.ts`：核心服务装配入口
- `src/repository.ts`：词条查询与写入
- `src/hot-terms.ts`：热门词统计逻辑
- `src/ai.ts`：AI 发音生成逻辑
- `prisma/schema.prisma`：数据库结构定义
- `prisma/migrations`：数据库迁移
- `prisma/seed.ts`：种子脚本

## 环境变量

在 `packages/api-core/.env` 中配置，参考 [packages/api-core/.env.example](D:/Project/HowDoYouSay/packages/api-core/.env.example)：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
```

如果首次安装依赖时 `pnpm` 拦截了 Prisma 的 build scripts，请先在仓库根目录执行：

```bash
pnpm approve-builds
```
