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

当前 AI 配置写在 `apps/api-edge/.dev.vars` 或 Cloudflare Worker 配置中：

- `AI_PROVIDER`：AI 提供商标识，仅支持 `openai`、`zhipu`、`nvidia`
- `AI_API_KEY`：模型服务 API Key
- `AI_BASE_URL`：兼容 OpenAI 协议的基础地址
- `AI_MODEL`：模型名称

如果切换到 NVIDIA 托管的 Kimi K2，可使用：

```env
AI_PROVIDER="nvidia"
AI_API_KEY="nvapi-..."
AI_BASE_URL="https://integrate.api.nvidia.com/v1"
AI_MODEL="moonshotai/kimi-k2-instruct"
```

当前后端会根据 `AI_PROVIDER` 选择调用方式：

- `openai`：走 OpenAI `responses`
- `zhipu`：走 `chat.completions`
- `nvidia`：走 `chat.completions`

## 词条生成接口约束

- `GET /api/pronunciations/stream?q=...` 的 `q` 最长为 `60` 个字符
- 在未命中数据库时，接口会先拦截明显无意义乱码，再决定是否调用 AI
- AI 生成结果会附带简短中文 `meaning` 字段，用于解释该技术词是什么、做什么
