import Link from "next/link";
import { ArrowRight, Briefcase, FileCheck2, MessagesSquare, Plug } from "lucide-react";
import { Panel } from "@/components/dashboard/Panel";
import { NAV } from "@/lib/nav";

const icons: Record<string, typeof Briefcase> = {
  "/linkedin": Briefcase,
  "/interview": MessagesSquare,
  "/cover-letter": FileCheck2,
  "/settings": Plug,
};

const tools = [
  ...(NAV.find((area) => area.id === "career")?.children ?? []),
  { href: "/settings", label: "Browser clipper", hint: "Save postings to your tracker" },
];

export function CareerTools() {
  return (
    <Panel id="career-tools" title="Career tools">
      <ul className="divide-y divide-line">
        {tools.map((tool) => {
          const Icon = icons[tool.href] ?? Briefcase;
          return (
            <li key={tool.href + tool.label}>
              <Link
                href={tool.href}
                className="group flex cursor-pointer items-center gap-3.5 px-5 py-3.5 transition-colors duration-150 hover:bg-hover"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-sunken text-ink-3 transition-colors duration-150 group-hover:border-brass/35 group-hover:text-brass">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium text-ink">{tool.label}</span>
                  <span className="block truncate text-small text-ink-3">{tool.hint}</span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-ink-3 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
