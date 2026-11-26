"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleAlert, Mic, MicOff, Minus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Field";
import { ANSWER_WORDS } from "@/lib/career/interview";
import { wordCount } from "@/lib/career/score";
import type { AnswerFeedback, InterviewQuestion } from "@/lib/schemas/career";
import { AnswerRubric, ScoreBreakdown } from "./Report";
import { useCareerPost } from "./useCareerPost";

export interface Attempt {
  id: string;
  questionId: string;
  answer: string;
  feedback: AnswerFeedback;
}

const CATEGORIES = [
  { id: "behavioral", label: "Behavioral" },
  { id: "technical", label: "Technical" },
  { id: "role", label: "Role-specific" },
] as const;

interface Recognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Appends what the user says to the answer, using the browser's own speech recognition. */
function Dictate({ onText }: { onText: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => {
    // Feature detection has to wait for the browser; the server render has no window.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(recognitionCtor() !== null);
    return () => recognition.current?.stop();
  }, []);
  if (!supported) return null;

  function toggle() {
    if (listening) return recognition.current?.stop();
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.continuous = true;
    r.interimResults = false;
    r.lang = navigator.language || "en-US";
    r.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) onText(event.results[i][0].transcript.trim());
      }
    };
    r.onend = () => setListening(false);
    recognition.current = r;
    r.start();
    setListening(true);
  }

  return (
    <Button variant="ghost" className="min-h-11 sm:min-h-9" onClick={toggle} aria-pressed={listening}>
      {listening ? <MicOff aria-hidden /> : <Mic aria-hidden />} {listening ? "Stop dictating" : "Dictate"}
    </Button>
  );
}

function Feedback({ feedback, earlier }: { feedback: AnswerFeedback; earlier: number[] }) {
  return (
    <div className="mt-4 grid min-w-0 gap-4 rounded-lg border border-line bg-sunken p-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:p-4">
      <div>
        <p className="text-small text-ink-2">Answer score</p>
        <p className="mt-1 font-mono text-page font-medium text-ink tabular">
          {feedback.score.total} <span className="text-small text-ink-3">/ 100</span>
        </p>
        {earlier.length > 0 && (
          <p className="mt-2 text-label text-ink-3">
            Earlier: <span className="font-mono tabular">{earlier.join(", ")}</span>
          </p>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <ScoreBreakdown score={feedback.score} />
        {feedback.rating.strengths.length > 0 && (
          <div>
            <h4 className="text-small font-medium text-ink-2">What works</h4>
            <ul className="mt-1.5 flex flex-col gap-1">
              {feedback.rating.strengths.map((s) => (
                <li key={s} className="flex gap-2 text-small text-ink-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-add" aria-hidden /> {s}
                </li>
              ))}
            </ul>
          </div>
        )}
        {feedback.rating.improvements.length > 0 && (
          <div>
            <h4 className="text-small font-medium text-ink-2">To improve</h4>
            <ul className="mt-1.5 flex flex-col gap-1">
              {feedback.rating.improvements.map((s) => (
                <li key={s} className="flex gap-2 text-small text-ink-2">
                  <Minus className="mt-0.5 size-3.5 shrink-0 text-del" aria-hidden /> {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionCard({ sessionId, question, attempts, hasKey }: { sessionId: string; question: InterviewQuestion; attempts: Attempt[]; hasKey: boolean }) {
  const [history, setHistory] = useState(attempts);
  const [answer, setAnswer] = useState(attempts.at(-1)?.answer ?? "");
  const { post, busy, error } = useCareerPost<{ id: string; feedback: AnswerFeedback }>();
  const latest = history.at(-1);
  const words = wordCount(answer);
  const headingId = `q-${question.id}`;

  async function submit() {
    const data = await post(`/api/career/interview/${sessionId}/answers`, { questionId: question.id, answer });
    if (data) setHistory((h) => [...h, { id: data.id, questionId: question.id, answer, feedback: data.feedback }]);
  }

  return (
    <article aria-labelledby={headingId} className="surface-card min-w-0 p-4 sm:p-5">
      <h3 id={headingId} className="text-lead font-semibold wrap-anywhere text-ink">
        {question.question}
      </h3>
      {(question.requirement || latest) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {question.requirement && <Badge className="max-w-full whitespace-normal wrap-anywhere">{question.requirement}</Badge>}
          {latest && <Badge tone="add"><Check aria-hidden="true" /> Practiced</Badge>}
        </div>
      )}
      <p className="mt-2 text-small wrap-anywhere text-ink-2">{question.assessing}</p>
      <div className="mt-4 grid min-w-0 gap-2">
        <Field
          label="Your answer"
          hint={<><span className="font-mono tabular">{words}</span> words · aim for {ANSWER_WORDS.min}–{ANSWER_WORDS.max}</>}
        >
          {(props) => <Textarea {...props} rows={5} value={answer} onChange={(event) => setAnswer(event.target.value)} />}
        </Field>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" className="min-h-11 sm:min-h-9" onClick={submit} loading={busy} disabled={!hasKey || !answer.trim()}>
            Get feedback
          </Button>
          <Dictate onText={(text) => setAnswer((a) => (a.trim() ? `${a.trimEnd()} ${text}` : text))} />
        </div>
        {error && (
          <p role="alert" className="flex gap-2 text-small text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
          </p>
        )}
      </div>
      {latest && <Feedback feedback={latest.feedback} earlier={history.slice(0, -1).map((a) => a.feedback.score.total)} />}
    </article>
  );
}

export function InterviewPractice({
  sessionId,
  questions,
  attempts,
  hasKey,
}: {
  sessionId: string;
  questions: InterviewQuestion[];
  attempts: Attempt[];
  hasKey: boolean;
}) {
  return (
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="grid min-w-0 gap-6">
        {CATEGORIES.map((c) => {
          const items = questions.filter((q) => q.category === c.id);
          if (!items.length) return null;
          return (
            <section key={c.id} aria-labelledby={`cat-${c.id}`} className="flex flex-col gap-3">
              <h2 id={`cat-${c.id}`} className="flex items-baseline gap-2 border-b border-line pb-2 text-title font-semibold tracking-[-0.015em] text-ink">
                {c.label} <Badge className="font-mono tabular" aria-hidden="true">{items.length}</Badge>
              </h2>
              {items.map((q) => (
                <QuestionCard key={q.id} sessionId={sessionId} question={q} attempts={attempts.filter((a) => a.questionId === q.id)} hasKey={hasKey} />
              ))}
            </section>
          );
        })}
      </div>
      <AnswerRubric sticky />
    </div>
  );
}
