import { cookies } from "next/headers";
import { AlertTriangle, Megaphone, Wrench, X } from "lucide-react";
import { dismissAnnouncement } from "@/app/actions/announcements";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { currentUser } from "@/lib/auth/current-user";
import { activeAnnouncement, dismissalCookie } from "@/lib/data/announcements";
import { cn } from "@/lib/cn";

export async function AnnouncementBanner() {
  const user = await currentUser();
  if (!user) return null;
  const announcement = await activeAnnouncement();
  if (!announcement) return null;

  const store = await cookies();
  if (store.get(dismissalCookie(user.id))?.value.split(",").includes(announcement.id)) return null;

  const warning = announcement.level === "warning";
  const maintenance = announcement.level === "maintenance";
  const label = warning ? "Warning" : maintenance ? "Maintenance" : "Announcement";
  const Icon = warning ? AlertTriangle : maintenance ? Wrench : Megaphone;

  return (
    <aside
      aria-label="Service announcement"
      className={cn(
        "border-b border-line bg-panel/95",
        warning && "bg-query-soft/30",
        maintenance && "bg-brass-soft/30",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 py-1 text-body text-ink wrap-anywhere">
          <Badge tone={warning ? "query" : maintenance ? "brass" : "neutral"} className="shrink-0">
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Badge>
          <span className="whitespace-pre-wrap">{announcement.body}</span>
        </div>
        <form action={dismissAnnouncement.bind(null, announcement.id)}>
          <Button type="submit" variant="ghost" size="icon" aria-label="Dismiss announcement">
            <X aria-hidden="true" />
          </Button>
        </form>
      </div>
    </aside>
  );
}
