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

## AI 配置

当前默认使用nvidia `moonshotai/kimi-k2-instruct`，相关变量写在 `apps/api-edge/.dev.vars` 或 Cloudflare Worker 配置中：

- `AI_PROVIDER`：AI 提供商标识，当前默认值为 `zhipu`
- `AI_API_KEY`：模型服务 API Key
- `AI_BASE_URL`：兼容 OpenAI 协议的基础地址
- `AI_MODEL`：模型名称

为兼容历史配置，`OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL` 仍可继续使用；当 `AI_*` 已配置时，优先读取 `AI_*`。

如果切换到 NVIDIA 托管的 Kimi K2，可使用：

```env
AI_PROVIDER="nvidia"
AI_API_KEY="nvapi-..."
AI_BASE_URL="https://integrate.api.nvidia.com/v1"
AI_MODEL="moonshotai/kimi-k2-instruct"
```

当前后端会优先读取 `AI_*`，并在 `AI_PROVIDER=openai` 时走 OpenAI `responses` 接口；像 NVIDIA 这类 OpenAI 兼容服务会自动走 `chat.completions` 流式调用。
