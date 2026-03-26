import { Flame, Headphones, SearchCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const terms = [
  {
    term: "TypeScript",
    ipa: "/ˈtaɪpˌskrɪpt/",
    zhApprox: "泰普-斯可瑞普特",
    note: "重音在 Type，Script 部分收短。",
  },
  {
    term: "Kubernetes",
    ipa: "/ˌkuːbərˈnɛtɪs/",
    zhApprox: "酷-伯-耐-提斯",
    note: "第三音节更重，结尾不要读成 tees。",
  },
  {
    term: "Redis",
    ipa: "/ˈrɛdɪs/",
    zhApprox: "瑞-迪斯",
    note: "常见口语里第一个音节更短更干脆。",
  },
];

export function TermsPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-3xl">词条列表页骨架</CardTitle>
            <CardDescription>
              这里是一个可继续扩展成搜索页或结果页的示例结构。
            </CardDescription>
          </div>
          <div className="flex w-full max-w-md gap-3">
            <Input placeholder="筛选词条" />
            <Button variant="outline">
              <SearchCode className="mr-2 h-4 w-4" />
              搜索
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1fr_18rem]">
        <div className="grid gap-4">
          {terms.map((item) => (
            <Card key={item.term}>
              <CardContent className="grid gap-5 p-6 md:grid-cols-[1fr_auto] md:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-semibold">{item.term}</h2>
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                      {item.ipa}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    中文近似读音：{item.zhApprox}
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">{item.note}</p>
                </div>
                <Button className="rounded-2xl">
                  <Headphones className="mr-2 h-4 w-4" />
                  播放发音
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>扩展点</CardTitle>
            <CardDescription>这个侧栏通常会接 API 状态、热门词和筛选项。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 rounded-2xl bg-secondary p-4">
              <Flame className="h-4 w-4 text-primary" />
              热门词条排行榜
            </div>
            <div className="rounded-2xl bg-secondary p-4">分页或无限滚动</div>
            <div className="rounded-2xl bg-secondary p-4">发音来源与音频链接</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
