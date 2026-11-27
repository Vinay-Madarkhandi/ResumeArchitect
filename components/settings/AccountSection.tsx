"use client";

import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Download, LogOut, Palette, Shield, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/Dialog";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { deleteAllMyData, deleteMyAccount } from "@/app/actions/account";
import {
  beginTwoFactor,
  changeEmail,
  changePassword,
  disableTwoFactor,
  enableTwoFactor,
  signOut,
  signOutEverywhere,
} from "@/app/actions/auth";

function subscribeTheme(cb: () => void) {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const readTheme = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function inputValue(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}

function Credentials({ twoFactor, passwordLabel = "Current password" }: { twoFactor: boolean; passwordLabel?: string }) {
  return (
    <>
      <Field label={passwordLabel}>
        {(p) => <Input {...p} type="password" name="password" autoComplete="current-password" required />}
      </Field>
      {twoFactor && <CodeField />}
    </>
  );
}

function CodeField() {
  return (
    <Field label="Authenticator or recovery code">
      {(p) => <Input {...p} name="code" autoComplete="one-time-code" required />}
    </Field>
  );
}

function SettingsForm({
  children,
  label,
  success,
  variant = "secondary",
  submit,
}: {
  children: ReactNode;
  label: string;
  success: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  submit: (form: FormData) => Promise<{ error?: string }>;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    try {
      const result = await submit(new FormData(form));
      if (result.error) return toast(result.error, "error");
      form.reset();
      toast(success, "success");
    } catch {
      toast("Couldn't update your account. Try again.", "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={run} className="flex max-w-md flex-col gap-3.5">
      {children}
      <Button type="submit" variant={variant} size="sm" loading={pending} className="self-start">
        {label}
      </Button>
    </form>
  );
}

export function AccountSection({ email, twoFactor }: { email: string; twoFactor: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [leaving, setLeaving] = useState<"one" | "all" | null>(null);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);

  async function leave(everywhere: boolean) {
    setLeaving(everywhere ? "all" : "one");
    try {
      await (everywhere ? signOutEverywhere() : signOut());
      router.push("/");
      router.refresh();
    } catch {
      toast("Couldn't sign out. Try again.", "error");
      setLeaving(null);
    }
  }

  return (
    <>
      <SettingsSection
        id="appearance"
        title="Appearance"
        description="Dark is easier on the eyes at night; light suits bright rooms."
      >
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-sunken text-ink-2">
              <Palette className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-body font-medium text-ink">
                {theme === "light" ? "Daylight vellum" : "Inkwell dark"}
              </p>
              <p className="mt-0.5 text-small text-ink-3">
                Saved to this browser. Your resume sheet stays print-white in both themes.
              </p>
            </div>
          </div>
          <ThemeToggle withLabel className="h-8 shrink-0 border border-line-strong bg-panel px-3 hover:border-ink-3" />
        </div>
      </SettingsSection>

      <SettingsSection
        id="account"
        title="Account"
        description="Manage your sign-in email, password, and active browser sessions."
      >
        <div className="surface-card divide-y divide-line overflow-hidden">
          <div className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-body font-semibold text-ink">Email address</h3>
                <p className="mt-0.5 text-small text-ink-2">
                  Currently signed in as <span className="font-medium text-ink">{email}</span>.
                </p>
              </div>
              <Badge tone="add">Verified</Badge>
            </div>
            <SettingsForm
              label="Change email"
              success="Check your new inbox for a verification link."
              submit={(form) => changeEmail(inputValue(form, "email"), inputValue(form, "password"), inputValue(form, "code"))}
            >
              <Field label="New email">
                {(p) => <Input {...p} type="email" name="email" autoComplete="email" required />}
              </Field>
              <Credentials twoFactor={twoFactor} />
            </SettingsForm>
          </div>

          <div className="p-5">
            <div className="mb-4">
              <h3 className="text-body font-semibold text-ink">Password</h3>
              <p className="mt-0.5 text-small text-ink-2">Choose a unique passphrase you don&rsquo;t reuse elsewhere.</p>
            </div>
            <SettingsForm
              label="Change password"
              success="Password updated."
              submit={(form) => changePassword(inputValue(form, "password"), inputValue(form, "next"), inputValue(form, "code"))}
            >
              <Credentials twoFactor={twoFactor} />
              <Field label="New password" hint="At least 10 characters.">
                {(p) => <Input {...p} type="password" name="next" autoComplete="new-password" minLength={10} required />}
              </Field>
            </SettingsForm>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-sunken/35 px-5 py-4">
            <div className="flex items-center gap-2.5 text-small text-ink-2">
              <LogOut className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
              <span>Sign out of this browser or revoke all other sessions.</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" loading={leaving === "one"} disabled={leaving !== null} onClick={() => leave(false)}>
                Sign out
              </Button>
              <Button size="sm" loading={leaving === "all"} disabled={leaving !== null} onClick={() => leave(true)}>
                Sign out everywhere
              </Button>
            </div>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        id="security"
        title="Two-factor authentication"
        description="Protect sign-in with an authenticator app."
        badge={twoFactor ? <Badge tone="add">Enabled</Badge> : <Badge>Off</Badge>}
      >
        <div className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Shield className="size-4 text-ink-2" aria-hidden="true" />
              <span className="text-body font-medium text-ink">Authenticator app (TOTP)</span>
            </div>
            <span className="text-label text-ink-3">{twoFactor ? "Active on this account" : "Recommended"}</span>
          </div>
          <div className="p-5">
            <TwoFactor enabled={twoFactor} />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        id="data"
        title="Your data"
        description="Export a portable archive of your resumes, match reports, and tracker history."
      >
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-body font-medium text-ink">JSON archive (.zip)</p>
            <p className="mt-0.5 text-small text-ink-2">
              Includes resumes, scans, and tracker entries. Your encrypted Gemini key is excluded.
            </p>
          </div>
          <a href="/api/account/export" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <Download aria-hidden="true" /> Download my data
          </a>
        </div>
      </SettingsSection>

      <SettingsSection
        id="danger-zone"
        title="Danger zone"
        description="Irreversible actions affecting your workspace data and account login."
      >
        <div className="surface-card divide-y divide-line overflow-hidden border-danger/30">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-body font-semibold text-ink">Delete data</h3>
              <p className="mt-0.5 text-small text-ink-2">
                Removes every resume, application, and your Gemini key. Your login stays.
              </p>
            </div>
            <DeleteAll />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-body font-semibold text-ink">Delete account</h3>
              <p className="mt-0.5 text-small text-ink-2">
                Permanently removes your login and saved data.
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="danger">
                  <Trash2 aria-hidden="true" /> Delete my account
                </Button>
              </DialogTrigger>
              <DialogContent
                title="Delete your account?"
                description="Your resumes, applications and login will be permanently deleted."
              >
                <SettingsForm
                  label="Permanently delete account"
                  variant="danger"
                  success="Account deleted."
                  submit={async (form) => {
                    const result = await deleteMyAccount(inputValue(form, "password"), inputValue(form, "code"));
                    return result.ok ? {} : result;
                  }}
                >
                  <Credentials twoFactor={twoFactor} />
                </SettingsForm>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </SettingsSection>
    </>
  );
}

function TwoFactor({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [secret, setSecret] = useState<string>();
  const [codes, setCodes] = useState<string[]>();
  const [copied, setCopied] = useState<"secret" | "codes" | null>(null);

  async function copyText(text: string, which: "secret" | "codes") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied((prev) => (prev === which ? null : prev)), 2500);
    } catch {}
  }

  if (codes) {
    return (
      <div className="max-w-md space-y-3">
        <p className="text-body font-medium text-ink">Save these recovery codes somewhere safe. Each works once.</p>
        <ul className="grid gap-1.5 rounded-lg border border-line bg-sunken p-3.5 font-mono text-small text-ink tabular sm:grid-cols-2">
          {codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => copyText(codes.join("\n"), "codes")}>
            {copied === "codes" ? <Check className="text-add" aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied === "codes" ? "Copied" : "Copy recovery codes"}
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              setCodes(undefined);
              setSecret(undefined);
              router.refresh();
            }}
          >
            Done
          </Button>
        </div>
      </div>
    );
  }

  if (enabled) {
    return (
      <SettingsForm
        label="Disable two-factor authentication"
        variant="danger"
        success="Two-factor authentication disabled."
        submit={async (form) => {
          const result = await disableTwoFactor(inputValue(form, "password"), inputValue(form, "code"));
          if (!result.error) router.refresh();
          return result;
        }}
      >
        <Credentials twoFactor />
      </SettingsForm>
    );
  }

  if (secret) {
    return (
      <div className="max-w-md space-y-4">
        <div className="space-y-2">
          <p className="text-small text-ink-2">Add a time-based account to your authenticator with this setup key.</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-md border border-line bg-sunken px-3 py-2 font-mono text-body text-ink">
              {secret}
            </code>
            <Button size="sm" onClick={() => copyText(secret, "secret")}>
              {copied === "secret" ? <Check className="text-add" aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied === "secret" ? "Copied" : "Copy key"}
            </Button>
          </div>
        </div>
        <SettingsForm
          label="Enable two-factor authentication"
          variant="primary"
          success="Two-factor authentication enabled."
          submit={async (form) => {
            const result = await enableTwoFactor(inputValue(form, "code"));
            if (result.codes) setCodes(result.codes);
            return result;
          }}
        >
          <Field label="Authenticator code">
            {(p) => <Input {...p} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required />}
          </Field>
        </SettingsForm>
      </div>
    );
  }

  return (
    <SettingsForm
      label="Set up two-factor authentication"
      success="Setup key generated."
      submit={async (form) => {
        const result = await beginTwoFactor(inputValue(form, "password"));
        if (result.secret) setSecret(result.secret);
        return result;
      }}
    >
      <Credentials twoFactor={false} />
    </SettingsForm>
  );
}

function DeleteAll() {
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const toast = useToast();

  async function run() {
    setPending(true);
    try {
      const result = await deleteAllMyData();
      if (!result.ok) toast(result.error, "error");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="danger">
          Delete all my data
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Delete all your data?"
        description="Every resume, application, and score history is permanently deleted, and your key is removed. You'll start setup again."
      >
        <Field label='Type "delete" to confirm'>
          {(p) => <Input {...p} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />}
        </Field>
        <div className="mt-5 flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button variant="danger" disabled={confirm.trim().toLowerCase() !== "delete"} loading={pending} onClick={run}>
            Delete everything
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
