// Shows the answers of all three models on one short page.
import { ArrowDown, ArrowUp, RotateCcw, Stethoscope } from "lucide-react";
import { useEffect, useRef } from "react";
import { fill, groupName } from "../text.js";
import { PeopleGrid } from "./Pictures.jsx";
import { GroupPicture, Listen, useText } from "./ui.jsx";

const LOWEST = 12;
const HIGHEST = 60;
const place = (bmi) => `${((Math.min(Math.max(bmi, LOWEST), HIGHEST) - LOWEST) / (HIGHEST - LOWEST)) * 100}%`;

export default function Result({ result, answers, onAgain }) {
  const t = useText();
  const heading = useRef(null);
  useEffect(() => heading.current.focus({ preventScroll: true }), []);

  const { diabetes, bmi, group } = result;
  const count = Math.round(diabetes.percent);
  const sentence = count < 1 ? t.resultLow : fill(t.result, { n: count });
  const advice = diabetes.ask_doctor ? [t.askDoctor, t.askDoctorText] : [t.belowLine, t.belowLineText];
  const isYoung = answers.Age <= 5;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <div className="card grid items-center gap-6 md:grid-cols-[2fr_3fr] md:gap-10">
        <div className="mx-auto w-full max-w-64 md:max-w-none"><PeopleGrid filled={count} label={sentence} /></div>
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">{sentence}</h1>
          <div className={`mt-5 flex gap-4 rounded-2xl border-3 border-charcoal p-4 ${diabetes.ask_doctor ? "bg-orange" : "bg-teal"}`}>
            <Stethoscope className="size-12 shrink-0" aria-hidden="true" />
            <div><p className="text-xl font-bold">{advice[0]}</p><p className="mt-1 font-medium">{advice[1]}</p></div>
          </div>
          {!diabetes.ask_doctor && isYoung && <p className="mt-3 font-bold">{t.youngWarning}</p>}
          <div className="mt-4"><Listen sentence={[sentence, ...advice].join(" ")} /></div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="card">
          <h2 className="text-xl">{t.reasons}</h2>
          <ul className="mt-3 space-y-2">
            {diabetes.reasons.map(({ feature, points }) => {
              const Arrow = points > 0 ? ArrowUp : ArrowDown;
              return <li key={feature} className="flex items-center gap-3 text-lg font-medium"><span className={`grid size-9 shrink-0 place-items-center rounded-lg border-2 border-charcoal ${points > 0 ? "bg-orange" : "bg-teal"}`}><Arrow aria-hidden="true" /></span>{t.short[feature]}<strong className="ml-auto">{points > 0 ? "+" : "−"}{Math.abs(points).toFixed(0)}</strong></li>;
            })}
          </ul>
        </div>

        <div className="card">
          <h2 className="text-xl">{t.yourBmi}</h2>
          <p className="mt-2 font-display text-5xl">{answers.BMI}</p>
          <div className="relative mt-6 h-5 rounded-full border-2 border-charcoal bg-white" aria-hidden="true">
            <div className="absolute inset-y-0 rounded-full bg-yellow" style={{ left: place(bmi.low), right: `calc(100% - ${place(bmi.high)})` }} />
            <div className="absolute -inset-y-2.5 w-1.5 -translate-x-1/2 rounded bg-charcoal" style={{ left: place(answers.BMI) }} />
          </div>
          <p className="mt-5 font-medium">{fill(t.usualBmi, { a: Math.round(bmi.low), b: Math.round(bmi.high) })}</p>
          <p className="mt-1 text-sm font-medium">{t.usualNote}</p>
        </div>

        <div className="card flex flex-col items-start">
          <h2 className="text-xl">{t.yourGroup}</h2>
          <GroupPicture name={group.name} className="mt-4 size-28" />
          <p className="mt-4 text-2xl font-bold">{groupName(t, group.name)}</p>
        </div>
      </div>

      <div className="mt-8 text-center"><button type="button" onClick={onAgain} className="press inline-flex items-center gap-2 bg-paper px-6 py-3 text-xl font-bold"><RotateCcw aria-hidden="true" />{t.again}</button></div>
    </div>
  );
}
