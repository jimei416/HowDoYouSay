# Backend 结构说明

## 定位

`packages/backend` 是 HowDoYouSay 的后端服务，负责术语查询、AI 发音生成、热词统计、数据库访问与健康检查。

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
- `src/lib/hot-terms-service.ts`：热词统计逻辑
- `src/lib/prisma.ts`：Prisma 客户端
- `src/lib/redis.ts`：Redis 客户端与连接管理
- `src/data/pronunciations.ts`：本地示例数据与查询逻辑
- `prisma/schema.prisma`：数据库结构定义
- `prisma/seed.ts`：种子脚本入口
- `prisma/seed-data.ts`：种子数据内容

## 维护规则

- 路由定义统一收敛到 `src/index.ts`
- 输入校验优先维护在 `src/lib/request-schemas.ts`
- 可复用业务逻辑优先放在 `src/lib`
- 数据持久化优先通过 Prisma 与 repository 模块处理
- 接口契约调整时，应同步关注前端调用影响
- 函数写法优先使用 `const` 定义，保持实现风格一致
- 接口返回值在不影响调用逻辑的情况下，优先补充中文提示信息
