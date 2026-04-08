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

## AI 环境变量

AI 相关配置统一由接入层传入，核心约定如下：

- `AI_PROVIDER`：仅支持 `openai`、`zhipu`、`nvidia`
- `AI_API_KEY`：服务商 API Key
- `AI_BASE_URL`：兼容 OpenAI 协议的基础地址
- `AI_MODEL`：模型名称
