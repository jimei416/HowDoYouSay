---
name: howdoyousay-frontend
description: 维护 HowDoYouSay 前端应用。适用于在 packages/frontend 下新增或修改页面、路由、组件、查询交互、SSE 发音流展示、API 接入，以及与 React 19、React Router、Vite、Tailwind CSS、shadcn 风格组件相关的前端实现任务。
---

# HowDoYouSay 前端技能

在 `packages/frontend` 内工作。保持现有技术栈、目录组织与组件组合方式，不随意引入新的状态管理、设计系统或数据层方案。

## 工作流程

1. 在进行结构性修改前，先阅读 `references/project-map.md`
2. 先确认 `src/app/router.tsx` 中的路由入口，再定位对应的 `src/pages`
3. 优先复用 `src/components` 与 `src/components/ui` 中已有组件
4. API 调用集中放在 `src/lib/api.ts`，共享类型集中放在 `src/lib/types.ts`
5. 完成修改后使用 `pnpm -C packages/frontend build` 验证

## 项目规则

- 保持当前应用为基于 Vite 的 React 单页应用
- 页面级组合逻辑优先放在 `src/pages`
- 展示型组件优先放在 `src/components`
- 复用 `src/lib/api.ts` 中已有的请求封装与错误处理模式
- 涉及后端数据时，先扩展 API 封装，再接入页面或组件
- 保持现有 Tailwind 原子类写法与 shadcn 风格组件方式
- 未经明确要求，不引入全局状态库
- 函数定义优先使用 `const` 形式，保持与项目现有风格一致
- 面向用户的状态文案、错误文案与提示文案优先使用中文

## 常见任务

### 新增或修改页面

- 更新 `src/app/router.tsx`
- 在 `src/pages` 中实现或修改对应页面文件
- 除非页面明确需要不同布局，否则沿用 `AppLayout`

### 新增或修改 API 驱动的交互

- 从 `src/lib/api.ts` 开始
- 请求与响应解析逻辑集中管理
- 若响应结构变化，同步更新 `src/lib/types.ts`
- API 封装稳定后，再接入页面或组件

### 处理发音流式返回

- 复用 `streamPronunciationGeneration`
- 保持 SSE 解析兼容 `event:` 与 `data:` 块格式
- 在界面中明确处理 `partial`、`result`、`saved` 与 `error` 事件

## 参考文件

- 阅读 `references/project-map.md` 获取技术栈、入口文件与编辑约束
