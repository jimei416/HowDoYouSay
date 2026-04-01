# API Edge 结构说明

## 定位

`apps/api-edge` 是部署到 Cloudflare Workers 的边缘 API 服务。

它负责：

- 接收 HTTP 请求
- 处理 CORS 与 SSE 输出
- 调用 `packages/api-core` 提供的业务逻辑
- 读取 Cloudflare Workers 环境变量绑定

## 本地开发

在仓库根目录执行：

```bash
pnpm dev:api-edge
```

本地环境变量写在 `apps/api-edge/.dev.vars`，可参考 `.dev.vars.example`。
