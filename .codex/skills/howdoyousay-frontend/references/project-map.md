# 前端结构说明

## 技术栈

- React 19
- React Router
- Vite
- TypeScript
- Tailwind CSS
- `src/components/ui` 下的 shadcn 风格基础组件

## 关键路径

- `packages/frontend/src/main.tsx`：应用启动入口
- `packages/frontend/src/app/router.tsx`：路由表入口
- `packages/frontend/src/pages`：页面级组件
- `packages/frontend/src/components`：可复用组件与业务组件
- `packages/frontend/src/lib/api.ts`：HTTP 与 SSE 访问层
- `packages/frontend/src/lib/types.ts`：前端共享响应类型与事件类型
- `packages/frontend/src/index.css`：全局样式

## 现有 API 模式

- `getPronunciations(query)`：普通 JSON 查询
- `getHotTerms(limit)`：普通 JSON 查询
- `recordHotTermEvent(term, eventType)`：上报行为事件
- `streamPronunciationGeneration(query, handlers)`：手动解析 SSE 数据块

## 编辑约束

- 路由统一在 `router.tsx` 中维护，不在其他位置分散声明
- 优先扩展现有组件，例如 `search-form`、`hot-terms-list`、`pronunciation-result-card`
- 如果适合复用，则不要把请求逻辑直接写进页面
- 当改动同时涉及类型、API 与页面时，优先顺序为：`types -> api -> component/page`
