import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFound({ title = "Page not found", body = "This page doesn't exist." }: { title?: string; body?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-sm">
        <div className="text-[13px] text-muted">404</div>
        <h1 className="mt-1 text-[18px] font-semibold">{title}</h1>
        <p className="mt-2 text-muted">{body}</p>
        <Button asChild variant="outline" className="mt-6"><Link to="/">Back to console</Link></Button>
      </div>
    </div>
  );
}
