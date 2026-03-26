import { ArrowRight, Search, Volume2, Waves } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const features = [
  {
    title: "路由已经接好",
    description: "使用 React Router 的布局路由，页面结构和扩展点已经预留。",
    icon: Waves,
  },
  {
    title: "样式体系已就位",
    description: "Tailwind CSS、设计变量和 `cn` 工具已经配置完成。",
    icon: Search,
  },
  {
    title: "shadcn 基础组件",
    description: "按钮、卡片、输入框已经放入项目，可继续按需扩展。",
    icon: Volume2,
  },
];

export function HomePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="overflow-hidden">
        <CardHeader className="space-y-4 pb-8">
          <div className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Frontend Starter
          </div>
          <CardTitle className="max-w-2xl text-4xl leading-tight sm:text-5xl">
            用一套干净的基础结构，把发音查询前端先跑起来。
          </CardTitle>
          <CardDescription className="max-w-xl text-base leading-7">
            这个页面只是骨架示例。你可以继续往里接真实 API、搜索交互、详情页、后台管理或组件库扩展。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Input placeholder="例如：TypeScript / Kubernetes / Redis" />
            <Button size="lg" className="rounded-2xl">
              搜索词条
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border/70 bg-background/70 p-4"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-semibold">{feature.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>推荐下一步</CardTitle>
            <CardDescription>基础骨架已经可用了，通常下一步会做这几件事。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <div className="rounded-2xl bg-secondary p-4">
              1. 接 `/api/pronunciations`，把搜索框改成真实查询。
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              2. 增加词条详情路由，例如 `/terms/:term`。
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              3. 补充 shadcn 表单、弹窗、Toast、表格等组件。
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle>查看路由示例页</CardTitle>
            <CardDescription className="text-primary-foreground/80">
              词条列表页已经预置了一个静态示例结构。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary" size="lg" className="rounded-2xl">
              <Link to="/terms">
                打开词条页
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
