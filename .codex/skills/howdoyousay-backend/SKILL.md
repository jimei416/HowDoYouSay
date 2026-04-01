---
name: howdoyousay-backend
description: 维护 HowDoYouSay 后端服务。适用于在 packages/backend 下新增或修改 HTTP 接口、请求校验、发音生成、Redis 热词统计、Prisma 持久化，以及与 Hono、Prisma、Redis、OpenAI 相关的后端实现任务。
---

# HowDoYouSay 后端技能

在 `packages/backend` 内工作。保持当前 Hono 加服务模块的结构，不随意引入更重的后端框架。

## 工作流程

1. 在进行较大修改前，先阅读 `references/project-map.md`
2. 先从 `src/index.ts` 理解路由暴露方式与响应结构
3. 输入校验保持在 `src/lib/request-schemas.ts`
4. 路由处理器保持轻量，可复用逻辑下沉到 `src/lib`
5. 完成后使用 `pnpm -C packages/backend build` 验证；涉及数据库时再确认 Prisma 命令

## 项目规则

- HTTP 路由统一维护在 `src/index.ts`
- 复用现有 `jsonError` 返回结构与数字错误码风格
- 查询参数与请求体继续使用现有 Zod 规则校验
- Redis 访问保持在独立服务模块中，例如 `hot-terms-service.ts`
- Prisma 访问优先放在 repository 或持久化辅助模块中，不直接塞入路由处理器
- 保持 `/api/pronunciations/stream` 当前 SSE 输出格式稳定
- 函数定义优先使用 `const` 形式，非必要不使用 `function` 声明
- 接口返回值在不破坏既有调用逻辑的前提下，优先补充中文提示信息

## 常见任务

### 新增或修改接口

- 先定义或扩展 Zod schema
- 如果路由不只是简单转发，则把业务逻辑放到 `src/lib`
- 返回结构保持与现有 API 风格一致

### 修改发音生成逻辑

- 优先检查 `ai-pronunciation-service.ts`
- 保持流式进度事件与前端契约一致
- AI 结果通过 pronunciation repository 持久化，不做临时直写

### 修改热词统计逻辑

- 在 `hot-terms-service.ts` 中调整
- 除非明确要求重构，否则保留 Redis 有序集合模型
- 时间窗口、衰减系数与权重调整要保持清晰、可追踪

## 参考文件

- 阅读 `references/project-map.md` 获取服务边界、数据流与常用命令
