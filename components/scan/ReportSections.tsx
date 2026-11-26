import { useId, type ReactNode } from "react";
import { AtsNote } from "@/components/scan/AtsNote";
import { CheckList, PredictedSkills, SkillTable } from "@/components/scan/reportParts";
import type { DetectedAts } from "@/lib/ats";
import { cn } from "@/lib/cn";
import type { MatchReport } from "@/lib/report/report";

function Section({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className={cn("surface-card min-w-0 p-4 sm:p-5", wide && "xl:col-span-2")}>
      <h2 id={heading} className="mb-3 text-title font-semibold tracking-[-0.015em] text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function ReportSections({ report, ats }: { report: MatchReport; ats: DetectedAts | null }) {
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <Section title="Hard skills" wide><SkillTable skills={report.hardSkills} label="Hard skills" /></Section>
      <Section title="Soft skills" wide><SkillTable skills={report.softSkills} label="Soft skills" /></Section>
      <Section title="Other keywords" wide><SkillTable skills={report.otherKeywords} label="Other keywords" /></Section>
      <Section title="Searchability"><CheckList checks={report.searchability} /></Section>
      <Section title="Formatting"><CheckList checks={report.formatting} /></Section>
      <Section title="Recruiter tips" wide><CheckList checks={report.recruiterTips} /></Section>
      <Section title="Predicted skills"><PredictedSkills skills={report.predictedSkills} /></Section>
      <Section title="ATS tips">
        {ats ? <AtsNote ats={ats} /> : (
          <p className="text-small text-ink-2">Use the file type requested by the employer, keep headings standard, and check the application’s parsed preview before submitting.</p>
        )}
      </Section>
    </div>
  );
}
