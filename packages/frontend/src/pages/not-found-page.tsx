import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const NotFoundPage = () => {
  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="text-4xl">404</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">这个路由还没有实现，或者地址写错了。</p>
        <Button asChild>
          <Link to="/">返回首页</Link>
        </Button>
      </CardContent>
    </Card>
  );
};
