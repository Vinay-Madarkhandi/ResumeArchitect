import type { Metadata } from "next";
import { AccountSection } from "@/components/settings/AccountSection";
import { GeminiKeyCard } from "@/components/settings/GeminiKeyCard";
import { PersonalTokens } from "@/components/settings/PersonalTokens";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { TrackerReminders } from "@/components/settings/TrackerReminders";
import { Badge } from "@/components/ui/Badge";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { listPersonalTokens } from "@/lib/auth/personal-tokens";
import { getProfileStatus } from "@/lib/data/profiles";

export const metadata: Metadata = { title: "Settings" };

const SECTIONS = [
  { href: "#gemini-key", label: "Gemini key" },
  { href: "#clipper-tokens", label: "Clipper tokens" },
  { href: "#reminders", label: "Reminders" },
  { href: "#appearance", label: "Appearance" },
  { href: "#account", label: "Account" },
  { href: "#security", label: "Two-factor" },
  { href: "#data", label: "Your data" },
  { href: "#danger-zone", label: "Danger zone" },
];

export default async function SettingsPage() {
  const user = await requireOnboardedUser();

  const [profile, tokens] = await Promise.all([getProfileStatus(user.id), listPersonalTokens(user.id)]);
  const keyStatus = profile?.gemini_key_status ?? "not_configured";
  const remindersEnabled = Boolean(profile?.tracker_reminders);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Settings</h1>
            <p className="mt-1.5 max-w-2xl text-body leading-relaxed text-ink-2">
              Manage your Gemini API key, browser clipper tokens, daily reminders, and account security.
            </p>
          </div>
          <p className="text-small text-ink-3">{user.email}</p>
        </div>

        <nav aria-label="Settings sections" className="mt-5 flex flex-wrap gap-1.5">
          {SECTIONS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex h-8 items-center rounded-md border border-line bg-panel px-2.5 text-small text-ink-2 transition-colors duration-150 hover:border-line-strong hover:bg-hover hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <SettingsSection
        id="gemini-key"
        title="Gemini API key"
        description="Every AI step runs on your own Gemini key. It is encrypted with AES-256-GCM at rest and never shown again."
      >
        <GeminiKeyCard embedded initialStatus={keyStatus} initialLast4={profile?.gemini_key_last4 ?? null} />
      </SettingsSection>

      <SettingsSection
        id="clipper-tokens"
        title="Personal API tokens"
        description="Connect the browser clipper extension to save job postings straight to your tracker."
      >
        <PersonalTokens embedded tokens={tokens} />
      </SettingsSection>

      <SettingsSection
        id="reminders"
        title="Job tracker reminders"
        description="Receive a morning email digest when interviews or follow-ups are scheduled for today."
        badge={remindersEnabled ? <Badge tone="add">Enabled</Badge> : <Badge>Off</Badge>}
      >
        <TrackerReminders embedded enabled={remindersEnabled} />
      </SettingsSection>

      <AccountSection email={user.email} twoFactor={Boolean(user.twoFactor)} />
    </div>
  );
}
