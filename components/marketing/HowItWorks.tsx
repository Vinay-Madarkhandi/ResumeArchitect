import { Container, DisplayHeading, Lede } from "./Section";

const PHASES = [
  {
    phase: "01",
    title: "Import or build your master",
    body: "Upload a PDF, Word (.docx), or plain text file, or compose from scratch in the guided builder. Everything normalizes into a clean single-column master resume.",
    spec: "Linear text stream · Standard H1 / H2 / H3 headings",
  },
  {
    phase: "02",
    title: "Scan against a real posting",
    body: "Gemini reads the job posting once into skills, role titles, and requirements. Your resume is scored deterministically against that schema in server code.",
    spec: "Weighted rubric · Identical score on every re-scan",
  },
  {
    phase: "03",
    title: "Proof, tailor, and export",
    body: "Edit directly on the Proof Canvas next to the report, or inspect AI rewrites as line-by-line redlines with reasons before exporting PDF or Word.",
    spec: "Byte-accurate PDF & Word · Zero unreviewed changes",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-20 border-t border-line py-20 lg:py-24">
      <Container>
        <div className="max-w-3xl">
          <DisplayHeading id="how-title">Three steps. Every number accounted for.</DisplayHeading>
          <Lede className="mt-4">
            Gemini parses the job once; deterministic code computes the match rate and checks structure. You stay in
            command of every word on the page.
          </Lede>
        </div>

        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {PHASES.map((p) => (
            <li key={p.phase} className="surface-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="font-mono text-label font-medium uppercase tracking-widest text-brass tabular">
                    Step {p.phase}
                  </span>
                  <span className="h-px w-6 bg-brass/40" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lead font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-small leading-relaxed text-pretty text-ink-2">{p.body}</p>
              </div>

              <p className="mt-6 border-t border-line pt-3 font-mono text-[11px] text-ink-3">{p.spec}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
