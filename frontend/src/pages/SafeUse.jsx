import { BookOpen, Check, Flag, FileX2, LockKeyhole, Pill, Stethoscope, Tent, X } from "lucide-react";
import { useText } from "../components/ui.jsx";

const DO_ICONS = [BookOpen, Stethoscope, Tent];
const DONT_ICONS = [FileX2, Pill, Stethoscope];

function Row({ sentences, icons, good }) {
  const Mark = good ? Check : X;
  return (
    <ul className="grid gap-6 sm:grid-cols-3">
      {sentences.map((sentence, i) => {
        const Icon = icons[i];
        return (
          <li key={sentence} className="card flex flex-col items-center text-center">
            <span className={`relative grid size-28 place-items-center rounded-full border-3 border-charcoal ${good ? "bg-teal" : "bg-pink"}`}>
              <Icon className="size-14" aria-hidden="true" />
              <span className="absolute -right-2 -bottom-2 grid size-11 place-items-center rounded-full border-3 border-charcoal bg-paper"><Mark strokeWidth={4} aria-hidden="true" /></span>
            </span>
            <p className="mt-5 text-xl font-bold">{sentence}</p>
          </li>
        );
      })}
    </ul>
  );
}

export default function SafeUse() {
  const t = useText();
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12">
      <h1 className="mb-8 text-center text-4xl">{t.safeTitle}</h1>
      <Row sentences={t.dos} icons={DO_ICONS} good />
      <Row sentences={t.donts} icons={DONT_ICONS} />
      <div className="grid gap-6 sm:grid-cols-2">
        {[[LockKeyhole, t.privacy], [Flag, t.survey]].map(([Icon, sentence]) => <p key={sentence} className="card flex items-center gap-4 bg-yellow text-lg font-bold"><Icon className="size-9 shrink-0" aria-hidden="true" />{sentence}</p>)}
      </div>
    </div>
  );
}
