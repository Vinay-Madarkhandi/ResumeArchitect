import { Container, DisplayHeading, Lede } from "./Section";

const RUBRIC_DIMENSIONS = [
  {
    name: "Hard technical competencies",
    weight: "45 pts",
    body: "Every technical skill extracted from the job requirements is inspected for exact match, verified synonym (such as TS for TypeScript), or omission, weighted by how critically the posting emphasizes it.",
  },
  {
    name: "Job title and hierarchy alignment",
    weight: "15 pts",
    body: "Verifies whether your previous job titles match the seniority and domain expectations of the target role, preventing automatic initial filtering by strict ATS parsers.",
  },
  {
    name: "Domain nomenclature and keywords",
    weight: "10 pts",
    body: "Industry methodologies, operational acronyms, and specialized framework terminology identified across the job description.",
  },
  {
    name: "Document searchability and metadata",
    weight: "15 pts",
    body: "Ensures contact information (email, phone, LinkedIn) resides in the primary body flow rather than header or footer bands that parsers frequently drop, with standard section naming and dates.",
  },
  {
    name: "Structural formatting invariants",
    weight: "10 pts",
    body: "Detects parsing hazards in uploaded PDF and Word documents: multi-column tables, floating text boxes, vector decorations, non-standard glyphs, and font embedding issues.",
  },
  {
    name: "Recruiter heuristic metrics",
    weight: "5 pts",
    body: "Evaluates measurable bullet structures (metrics, percentages, scale, latency), overall document density, and flags overused corporate buzzwords.",
  },
];

export function ReportAnatomy() {
  return (
    <section id="report" aria-labelledby="report-title" className="scroll-mt-20 border-y border-line bg-sunken/35 py-20 lg:py-28">
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <DisplayHeading id="report-title">What a match report tells you.</DisplayHeading>
          <Lede className="mt-4">
            Gemini parses the job posting once into a structured schema of requirements, titles, and competencies. Your
            resume is scored against that schema deterministically in code.
          </Lede>
          <div className="surface-card mt-6 p-4">
            <p className="font-mono text-label font-semibold uppercase tracking-wider text-brass">
              Why deterministic scoring matters
            </p>
            <p className="mt-1.5 text-small leading-relaxed text-ink-2">
              Rescanning the same resume and job yields the exact same score every time. No random LLM score drift, no
              unpredictable black-box rankings.
            </p>
          </div>
        </div>

        <dl className="border-t border-line">
          {RUBRIC_DIMENSIONS.map((p) => (
            <div
              key={p.name}
              className="grid gap-2 border-b border-line py-5 sm:grid-cols-[12.5rem_minmax(0,1fr)] sm:gap-6"
            >
              <div>
                <dt className="text-body font-semibold text-ink">{p.name}</dt>
                <dd className="mt-0.5 font-mono text-label font-medium text-brass tabular">{p.weight}</dd>
              </div>
              <dd className="text-small leading-relaxed text-pretty text-ink-2">{p.body}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
