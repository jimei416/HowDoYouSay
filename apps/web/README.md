# Web 结构说明

## 定位

`apps/web` 是部署到 Cloudflare Workers 的前端应用。

它负责：

- 构建 React 页面
- 通过 Workers Assets 分发静态资源
- 在 SPA 路由场景下回退到 `index.html`
- 通过 Worker 运行时 `API_ORIGIN` 将 `/api` 代理到 `apps/api-edge`

## 本地开发

在仓库根目录执行：

```bash
pnpm dev:web
```

默认本地端口为 `5178`，开发环境会把 `/api`、`/healthz`、`/readyz` 代理到本地的 `apps/api-edge`。
