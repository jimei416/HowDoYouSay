# API Edge 结构说明

`apps/api-edge` 是部署到 Cloudflare Workers 的边缘 API 服务，负责：

- 接收 HTTP 请求
- 处理 CORS 和 SSE
- 调用 `packages/api-core` 的业务逻辑

## 本地开发

```bash
pnpm dev:api-edge
```

本地环境变量写在 `apps/api-edge/.dev.vars`，可参考 `.dev.vars.example`。
