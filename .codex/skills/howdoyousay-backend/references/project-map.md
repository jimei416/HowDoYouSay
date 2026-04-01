# 后端结构说明

## 技术栈

- Hono
- Prisma
- Redis via ioredis
- OpenAI SDK
- TypeScript

## 关键路径

- `packages/backend/src/index.ts`：路由注册与 HTTP 入口
- `packages/backend/src/lib/request-schemas.ts`：Zod 请求校验
- `packages/backend/src/lib/pronunciation-repository.ts`：发音数据查询与持久化
- `packages/backend/src/lib/ai-pronunciation-service.ts`：AI 发音生成流程
- `packages/backend/src/lib/hot-terms-service.ts`：基于 Redis 的热词评分逻辑
- `packages/backend/src/lib/prisma.ts`：Prisma 客户端
- `packages/backend/src/lib/redis.ts`：Redis 客户端与连接守卫
- `packages/backend/prisma/schema.prisma`：数据库结构
- `packages/backend/prisma/seed.ts`：种子数据入口

## 现有接口

- `GET /api/pronunciations`
- `GET /api/pronunciations/stream`
- `GET /api/hot-terms`
- `POST /api/hot-terms/event`
- `GET /healthz`
- `GET /readyz`

## 编辑约束

- 先扩展请求 schema，再修改 handler 内部逻辑
- 除非用户明确要求变更契约，否则尽量保持响应结构稳定
- 如果改动会影响前端消费方式，应显式关注 SSE 或 JSON 契约变化
- 优先在 `src/lib` 中增加小而清晰的函数，不要持续膨胀 `src/index.ts`

## 常用命令

- `pnpm -C packages/backend dev`
- `pnpm -C packages/backend build`
- `pnpm -C packages/backend db:up`
- `pnpm -C packages/backend db:setup`
