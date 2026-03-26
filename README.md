# HowDoYouSay

一个面向技术名词的发音查询项目，目前包含：

- `packages/backend`：Hono + Prisma + Redis 的后端 API
- `packages/frontend`：React + React Router + Tailwind CSS + shadcn/ui + Vite 的前端基础结构

后端 API 支持：

- IPA 音标
- 中文近似读音
- 发音拆解
- 音频链接（词条中可选）

## 启动

```bash
pnpm install
pnpm db:up
pnpm db:setup
pnpm dev
```

打开：

- 后端：`http://localhost:3000`
- 前端：`http://localhost:5173`

当前根路径的后端服务仍然返回 JSON，前端页面在独立的 Vite 应用中运行。

## 前端启动

```bash
pnpm install
pnpm dev:frontend
```

## 前后端常用命令

```bash
pnpm dev:backend
pnpm dev:frontend
pnpm build:backend
pnpm build:frontend
pnpm preview:frontend
```

## API

### `GET /api/pronunciations`

- 不带参数：返回全部词条
- 带 `q` 参数：按词条、别名、IPA、中文近似读音、拆解内容做模糊匹配

示例：

```bash
curl "http://localhost:3000/api/pronunciations?q=typescript"
```

### `GET /api/hot-terms`

获取近期热门词列表。

- `limit`（可选）：返回数量，默认 `10`，范围 `1-50`

示例：

```bash
curl "http://localhost:3000/api/hot-terms?limit=10"
```

返回结构：

```json
{
  "total": 2,
  "data": [
    { "term": "TypeScript", "score": 15.25 },
    { "term": "Docker", "score": 9.4 }
  ]
}
```

### `POST /api/hot-terms/event`

上报词条行为事件，服务端按行为权重累计热度。

- `term`：词条文本（必填）
- `eventType`：`search | click | expose | play`（必填）

示例：

```bash
curl -X POST "http://localhost:3000/api/hot-terms/event" \
  -H "Content-Type: application/json" \
  -d '{"term":"TypeScript","eventType":"click"}'
```

返回结构：

```json
{
  "ok": true
}
```

## 热门权重模型

- 行为权重：`click=3`、`search=2`、`play=1.5`、`expose=1`
- 统计窗口：最近 7 天
- 时间衰减：第 `d` 天前的权重系数为 `0.85^d`（`d=0` 代表今天）

综合分公式：

```
score(term) = Σ(0.85^d × dailyScore_d)
dailyScore_d = 3*click + 2*search + 1.5*play + 1*expose
```

### `GET /healthz`

健康检查接口，返回：

````json
{
  "status": "ok"
}

### `GET /readyz`

就绪检查接口（会检测 PostgreSQL 和 Redis 连接），成功返回：

```json
{
  "status": "ok",
  "db": "ok",
  "redis": "PONG"
}
````

````

返回结构：

```json
{
  "query": "typescript",
  "total": 1,
  "data": [
    {
      "term": "TypeScript",
      "ipa": "/ˈtaɪpˌskrɪpt/",
      "zhApprox": "泰普-斯可瑞普特",
      "breakdown": ["Type: /taɪp/", "Script: /skrɪpt/"],
      "notes": "重音在 Type 上，Script 部分要短促。"
    }
  ]
}
````

## 目录

- `packages/backend/src/index.ts`: Hono 服务入口，仅提供 API
- `packages/backend/src/data/pronunciations.ts`: 词条数据结构、示例词库、搜索逻辑
- `packages/frontend/src/app/router.tsx`: React Router 路由入口
- `packages/frontend/src/components/ui/*`: shadcn 风格基础组件
- `packages/frontend/src/pages/*`: 页面骨架示例

## 下一步建议

- 增加管理后台，支持词条增删改
- 根据查询热点优化 Redis 缓存策略（TTL、预热）
- 对接 TTS 或词典音频源，填充 `audioUrl`
