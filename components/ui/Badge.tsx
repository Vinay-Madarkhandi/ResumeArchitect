import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const badge = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-px text-label font-medium [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "border-line bg-hover/80 text-ink-2",
        brass: "border-brass/25 bg-brass-soft text-brass",
        add: "border-add/25 bg-add-soft text-add",
        del: "border-del/25 bg-del-soft text-del",
        query: "border-query/25 bg-query-soft text-query",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...props} />;
}
