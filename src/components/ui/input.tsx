import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const fieldBase = "w-full rounded-md border border-line bg-white px-3 text-[15px] placeholder:text-faint focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(fieldBase, "h-9", className)} {...p} />
));
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(fieldBase, "py-2 font-mono text-[13px]", className)} {...p} />
));
Textarea.displayName = "Textarea";

export function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium">
      {children}
      {hint && <span className="font-normal text-faint">{hint}</span>}
    </span>
  );
}
