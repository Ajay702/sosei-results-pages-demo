import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFound({ title = "Page not found", body = "This page doesn't exist." }: { title?: string; body?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100"><SearchX className="size-5 text-slate-500" /></div>
        <div className="text-xs font-medium uppercase tracking-wider text-slate-400">404</div>
        <h1 className="mt-1 text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted">{body}</p>
        <Button asChild variant="outline" className="mt-6"><Link to="/">Back to console</Link></Button>
      </div>
    </div>
  );
}
