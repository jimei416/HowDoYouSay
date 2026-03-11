# HowDoYouSay

一个面向技术名词的发音查询后端服务，提供 API 给前端调用，支持：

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

打开 `http://localhost:3000`

根路径会返回服务信息 JSON，不提供前端页面。

## API

### `GET /api/pronunciations`

- 不带参数：返回全部词条
- 带 `q` 参数：按词条、别名、IPA、中文近似读音、拆解内容做模糊匹配

示例：

```bash
curl "http://localhost:3000/api/pronunciations?q=typescript"
```

### `GET /healthz`

健康检查接口，返回：

```json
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
```
```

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
```

## 目录

- `src/index.ts`: Hono 服务入口，仅提供 API
- `src/data/pronunciations.ts`: 词条数据结构、示例词库、搜索逻辑

## 下一步建议

- 增加管理后台，支持词条增删改
- 根据查询热点优化 Redis 缓存策略（TTL、预热）
- 对接 TTS 或词典音频源，填充 `audioUrl`
