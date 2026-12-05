import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badge = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium [&_svg]:size-3", {
  variants: {
    variant: {
      default: "bg-slate-100 text-slate-700",
      green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15",
      amber: "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20",
      red: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/15",
      indigo: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/15",
      outline: "ring-1 ring-line text-slate-600 bg-white",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...p }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...p} />;
}
