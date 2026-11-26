import { Cpu, DatabaseBackup, KeyRound, Lock } from "lucide-react";
import { Container, DisplayHeading, Lede } from "./Section";

const GUARANTEES = [
  {
    icon: Lock,
    title: "Envelope encryption (AES-256-GCM)",
    body: "Your Gemini API key is sealed at rest with an encryption key held exclusively in your server environment. It is decrypted only in ephemeral memory to run your requests.",
  },
  {
    icon: Cpu,
    title: "Local deterministic evaluation",
    body: "ATS match scoring, keyword matching, and structure checks execute entirely in your server process. No third-party analytics or tracker beacons.",
  },
  {
    icon: KeyRound,
    title: "Direct Google AI Studio connection",
    body: "AI steps travel straight from your server to Google over HTTPS under your personal API key. No intermediate proxies or telemetry brokers.",
  },
  {
    icon: DatabaseBackup,
    title: "Your database, your exports",
    body: "Resumes, job posts, scans, and tracker entries live in your own Postgres database and S3-compatible bucket, with one-click full JSON archive export.",
  },
];

export function SelfHosted() {
  return (
    <section id="self-hosted" aria-labelledby="self-hosted-title" className="scroll-mt-20 border-y border-line bg-sunken/35 py-20 lg:py-28">
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="min-w-0">
          <DisplayHeading id="self-hosted-title">Zero outbound telemetry. Total data sovereignty.</DisplayHeading>
          <Lede className="mt-4">
            ResumeArchitect runs inside your own stack. Your resumes, job history, and notes stay in your personal
            database—never shared, never sold.
          </Lede>

          <div className="surface-card mt-8 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunken/80 px-4 py-2.5 text-label">
              <span className="font-mono text-ink-3">docker-compose.yml · stack topology</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-add">
                <span className="size-1.5 rounded-full bg-add" aria-hidden="true" /> Self-hosted stack
              </span>
            </div>
            <div className="p-4 font-mono text-[12px] leading-6 text-ink-2">
              <div className="text-ink-3"># Initialize local environment</div>
              <div className="font-semibold text-ink">docker compose up -d --build</div>
              <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-ink-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-ink-2">postgres:17-alpine</span>
                  <span>encrypted records &amp; scans</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-ink-2">redis:7-alpine</span>
                  <span>background job queues</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-ink-2">s3-storage</span>
                  <span>uploads, PDFs &amp; backups</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-ink-2">web (Next.js)</span>
                  <span className="text-brass">zero telemetry</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid content-start gap-4">
          {GUARANTEES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="surface-card flex items-start gap-3.5 p-5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-sunken text-brass">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-lead font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-small leading-relaxed text-pretty text-ink-2">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
