import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** A status label: plain text with a small dot. No pill, no fill. */
const badge = cva("inline-flex items-center gap-1.5 text-[13px] text-muted before:size-1.5 before:shrink-0 before:rounded-full before:content-['']", {
  variants: {
    variant: {
      default: "before:hidden",
      green: "before:bg-ok",
      amber: "before:bg-warn",
      red: "before:bg-bad",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...p }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...p} />;
}
