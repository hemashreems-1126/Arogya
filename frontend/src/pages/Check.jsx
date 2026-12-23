// Asks 8 questions, one at a time, then shows the result.
import { ArrowLeft, ArrowRight, Bike, Check as Tick, Droplets, Footprints, HeartPulse, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { sendAnswers } from "../api.js";
import { Face, Person } from "../components/Pictures.jsx";
import Result from "../components/Result.jsx";
import { Listen, Status, useText } from "../components/ui.jsx";

const ORDER = ["Age", "Sex", "BMI", "HighBP", "HighChol", "PhysActivity", "DiffWalk", "GenHlth"];
const AGES = ["18–24", "25–29", "30–34", "35–39", "40–44", "45–49", "50–54", "55–59", "60–64", "65–69", "70–74", "75–79", "80+"];
const YES_NO = {
  HighBP: { icon: HeartPulse, color: "bg-pink", canBeUnsure: true },
  HighChol: { icon: Droplets, color: "bg-yellow", canBeUnsure: true },
  PhysActivity: { icon: Bike, color: "bg-teal" },
  DiffWalk: { icon: Footprints, color: "bg-orange" },
};

// Invented people for the demo. They are not from the survey.
const SAMPLES = [
  { picture: { woman: true, color: "#7cc6b8" }, age: 28, answers: { Age: 2, Sex: 0, BMI: 22.5, HighBP: 0, HighChol: 0, PhysActivity: 1, DiffWalk: 0, GenHlth: 2 } },
  { picture: { old: true, stick: true, width: 1.4 }, age: 67, answers: { Age: 10, Sex: 1, BMI: 34, HighBP: 1, HighChol: 1, PhysActivity: 0, DiffWalk: 1, GenHlth: 4 } },
];

function Choice({ selected, onClick, children, className = "" }) {
  return <button type="button" aria-pressed={selected} onClick={onClick} className={`press flex flex-col items-center justify-center gap-2 bg-paper p-3 text-lg font-bold aria-pressed:bg-orange ${className}`}>{children}</button>;
}

function HeightWeight({ body, setBody, woman, onDone }) {
  const t = useText();
  const [wrong, setWrong] = useState(false);
  const height = Number(body.feet) * 30.48 + Number(body.inches || 0) * 2.54;
  const bmi = Number(body.weight) / (height / 100) ** 2;
  const usable = body.feet !== "" && body.weight !== "" && height >= 90 && height <= 240 && Number(body.inches || 0) >= 0 && Number(body.inches || 0) < 12 && bmi >= 12 && bmi <= 98;
  const box = (name, unit, label) => (
    <label className="flex items-center gap-2 text-lg font-bold">
      <input type="number" inputMode="decimal" min="0" aria-label={`${label} (${unit})`} aria-invalid={wrong && !usable} value={body[name]} onChange={(e) => setBody({ ...body, [name]: e.target.value })} className="w-20 rounded-xl border-3 border-charcoal bg-white px-2 py-3 text-center text-2xl font-bold" />{unit}
    </label>
  );
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (usable) onDone(Number(bmi.toFixed(1))); else setWrong(true); }} className="flex flex-wrap items-center justify-center gap-8">
      <Person woman={woman} className="h-52" width={usable ? Math.min(Math.max(bmi / 23, 0.75), 1.7) : 1} />
      <div className="space-y-5">
        <fieldset><legend className="mb-2 text-xl font-bold">{t.height}</legend><div className="flex flex-wrap gap-4">{box("feet", t.feet, t.height)}{box("inches", t.inches, t.height)}</div></fieldset>
        <fieldset><legend className="mb-2 text-xl font-bold">{t.weight}</legend>{box("weight", "kg", t.weight)}</fieldset>
        {wrong && !usable && <p role="alert" className="font-bold text-[#a3191f]">{t.checkBody}</p>}
        <button type="submit" className="press inline-flex items-center gap-2 bg-orange px-6 py-3 text-xl font-bold">{t.next}<ArrowRight aria-hidden="true" /></button>
      </div>
    </form>
  );
}

export default function Check() {
  const t = useText();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [body, setBody] = useState({ feet: "", inches: "", weight: "" });
  const [result, setResult] = useState(null);
  const [state, setState] = useState("asking"); // asking, waiting, failed or done
  const heading = useRef(null);

  useEffect(() => { if (step > 0) heading.current?.focus(); }, [step]);

  async function finish(finalAnswers) {
    setAnswers(finalAnswers);
    setState("waiting");
    try {
      setResult(await sendAnswers(finalAnswers));
      setState("done");
    } catch {
      setState("failed");
    }
    window.scrollTo(0, 0);
  }

  function answer(name, value) {
    const updated = { ...answers, [name]: value };
    setAnswers(updated);
    if (step === ORDER.length - 1) finish(updated);
    else setStep(step + 1);
  }

  function startAgain() {
    setStep(0);
    setAnswers({});
    setBody({ feet: "", inches: "", weight: "" });
    setState("asking");
  }

  if (state === "waiting") return <Status />;
  if (state === "failed") {
    return <div className="text-center"><Status failed /><button type="button" onClick={() => setState("asking")} className="press bg-paper px-6 py-3 text-lg font-bold">{t.back}</button></div>;
  }
  if (state === "done") return <Result result={result} answers={answers} onAgain={startAgain} />;

  const name = ORDER[step];
  const yesNo = YES_NO[name];

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <div role="progressbar" aria-valuemin="1" aria-valuemax={ORDER.length} aria-valuenow={step + 1} aria-label={t.check} className="flex gap-1.5">
        {ORDER.map((item, i) => <span key={item} className={`h-3 flex-1 rounded-full border-2 border-charcoal ${i <= step ? "bg-orange" : "bg-paper"}`} />)}
      </div>

      <div className="mt-6 text-center">
        <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">{t.questions[name]}</h1>
        <div className="mt-4"><Listen sentence={t.questions[name]} /></div>
      </div>

      <div className="mt-5">
        {name === "Age" && <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{AGES.map((label, i) => <Choice key={label} selected={answers.Age === i + 1} onClick={() => answer("Age", i + 1)} className="py-5 text-xl">{label}</Choice>)}</div>}

        {name === "Sex" && (
          <div className="mx-auto grid max-w-lg grid-cols-2 gap-5">
            <Choice selected={answers.Sex === 0} onClick={() => answer("Sex", 0)}><Person woman className="h-44" />{t.woman}</Choice>
            <Choice selected={answers.Sex === 1} onClick={() => answer("Sex", 1)}><Person className="h-44" />{t.man}</Choice>
          </div>
        )}

        {name === "BMI" && <HeightWeight body={body} setBody={setBody} woman={answers.Sex === 0} onDone={(bmi) => answer("BMI", bmi)} />}

        {yesNo && (
          <div className="mx-auto max-w-lg">
            <div className={`mx-auto mb-6 grid size-40 place-items-center rounded-full border-3 border-charcoal ${yesNo.color}`}><yesNo.icon className="size-24" strokeWidth={1.75} aria-hidden="true" /></div>
            <div className="grid grid-cols-2 gap-5">
              <Choice selected={answers[name] === 1} onClick={() => answer(name, 1)} className="py-6"><Tick className="size-12" strokeWidth={3} aria-hidden="true" />{t.yes}</Choice>
              <Choice selected={answers[name] === 0} onClick={() => answer(name, 0)} className="py-6"><X className="size-12" strokeWidth={3} aria-hidden="true" />{yesNo.canBeUnsure ? t.noOrNotSure : t.no}</Choice>
            </div>
          </div>
        )}

        {name === "GenHlth" && <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{t.health.map((label, i) => <Choice key={i} selected={answers.GenHlth === i + 1} onClick={() => answer("GenHlth", i + 1)}><Face level={i + 1} className="size-20" />{label}</Choice>)}</div>}
      </div>

      {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="mt-8 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-lg font-bold"><ArrowLeft aria-hidden="true" />{t.back}</button>}

      {step === 0 && (
        <div className="mt-10 text-center">
          <p className="font-bold">{t.sample}</p>
          <div className="mt-3 flex justify-center gap-4">
            {SAMPLES.map((sample) => <button key={sample.age} type="button" aria-label={`${t.sample}: ${sample.age}`} onClick={() => finish(sample.answers)} className="press flex items-center gap-2 bg-paper px-4 py-2 text-xl font-bold"><Person {...sample.picture} className="h-16" />{sample.age}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}
