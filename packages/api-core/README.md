# API Core 结构说明

`packages/api-core` 是共享后端核心包，不单独部署，负责：

- Prisma schema、迁移和 seed
- 共享类型与请求校验
- Workers 兼容的数据访问与业务服务

## 主要模块

- `src/types.ts`
- `src/request-schemas.ts`
- `src/services.ts`
- `src/repository.ts`
- `src/hot-terms.ts`
- `src/ai.ts`
- `prisma/schema.prisma`

## 环境变量

写在 `packages/api-core/.env`，参考 [packages/api-core/.env.example](D:/Project/HowDoYouSay/packages/api-core/.env.example)：

```env
DATABASE_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://<neon_user>:<neon_password>@<neon_host>/<database>?sslmode=require&connect_timeout=15"
```

如果首次安装依赖时 Prisma build scripts 被拦截，先执行：

```bash
pnpm approve-builds
```
