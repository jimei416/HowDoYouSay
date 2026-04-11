# Web 结构说明

`apps/web` 是部署到 Cloudflare Workers 的前端应用，负责页面、静态资源和 `/api` 代理。

## 本地开发

```bash
pnpm dev:web
```

- 默认端口：`5178`
- `pnpm dev:web` 启动的是 Vite，不读取 `apps/web/.dev.vars`
- 本地 `/api`、`/healthz`、`/readyz` 代理目标由 [vite.config.ts](D:/Project/HowDoYouSay/apps/web/vite.config.ts) 配置，当前默认是 `http://127.0.0.1:8787`

## Worker 运行时配置

`apps/web/.dev.vars` 只给 `wrangler dev` 用：

```env
API_ORIGIN="http://127.0.0.1:8787"
```

线上配置写在 [apps/web/wrangler.toml](D:/Project/HowDoYouSay/apps/web/wrangler.toml)：

```toml
[assets]
run_worker_first = true

[vars]
API_ORIGIN = "https://howdoyousay-api-edge.<your-subdomain>.workers.dev"

[[services]]
binding = "API_EDGE"
service = "howdoyousay-api-edge"
```

- 浏览器始终请求相对路径 `/api/...`
- 线上优先通过 `API_EDGE` 直连 `apps/api-edge`
- `API_ORIGIN` 作为回退配置保留
- 修改 `wrangler.toml` 后需要重新执行 `pnpm deploy:web`

## 页面与 SEO

- 首页与词条页会在客户端更新页面级 `title`、`description`、`canonical`、Open Graph 与 JSON-LD 结构化数据
- 静态搜索引擎文件放在 `apps/web/public/`：
  - `robots.txt`
  - `og-cover.svg`
- `sitemap.xml` 由 `src/worker.ts` 在运行时动态生成，会自动包含首页、词条列表页和 `/terms/:term` 词条详情页
- 如果后续变更正式域名，需要同步更新上述静态文件和前端 SEO 配置中的域名常量

## 查询交互约束

- 搜索输入框限制最长 `60` 个字符
- 词条详情页会展示技术词的简短中文 `meaning` 解释，帮助用户快速理解词义
