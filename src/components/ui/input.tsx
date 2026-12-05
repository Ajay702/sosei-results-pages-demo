import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const base = "w-full rounded-lg border border-line bg-white px-3 text-sm shadow-xs placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-3 focus:ring-indigo-500/15";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(base, "h-9", className)} {...p} />
));
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(base, "py-2 font-mono text-xs", className)} {...p} />
));
Textarea.displayName = "Textarea";

export function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium text-slate-700">
      {children}
      {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
    </span>
  );
}
