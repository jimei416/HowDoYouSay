# Frontend 结构说明

## 定位

`packages/frontend` 是 HowDoYouSay 的前端应用，负责术语查询、结果展示、热门词条展示与发音流式反馈。

## 技术栈

- React 19
- React Router
- Vite
- TypeScript
- Tailwind CSS
- shadcn 风格基础组件

## 目录结构

- `src/main.tsx`：应用启动入口
- `src/app/router.tsx`：路由配置入口
- `src/pages`：页面级组件
- `src/components`：业务组件与布局组件
- `src/components/ui`：基础 UI 组件
- `src/lib/api.ts`：HTTP 与 SSE 请求封装
- `src/lib/types.ts`：共享类型定义
- `src/lib/utils.ts`：通用工具函数
- `src/index.css`：全局样式

## 维护规则

- 页面路由统一收敛到 `src/app/router.tsx`
- 页面级逻辑优先放在 `src/pages`
- 可复用组件优先放在 `src/components`
- 请求逻辑优先统一维护在 `src/lib/api.ts`
- 涉及接口响应变更时，同步更新 `src/lib/types.ts`
- 函数写法优先使用 `const` 定义，保持风格统一
- 面向用户的提示文案、错误提示与状态说明优先使用中文
