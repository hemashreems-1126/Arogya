// The technical page: one tab for each part of the project. In English only.
import { useState } from "react";
import { useResults } from "../api.js";
import { Columns, LineWithComparison, Rows, Table } from "../components/Charts.jsx";
import { GroupPicture, Status } from "../components/ui.jsx";
import { TEXT, groupName } from "../text.js";

const t = TEXT.en;
const percent = (value) => `${Math.round(value * 100)}%`;
const number = (value) => value.toLocaleString("en-US");

function Big({ value, name, note }) {
  return <div className="card"><p className="font-display text-4xl">{value}</p><p className="mt-1 text-lg font-bold">{name}</p><p className="text-sm font-medium">{note}</p></div>;
}
function Card({ title, note, children, className = "" }) {
  return <section className={`card ${className}`}><h2 className="mb-4 text-2xl">{title}</h2>{children}{note && <p className="mt-3 font-medium">{note}</p>}</section>;
}
const Grid = ({ children, columns = "md:grid-cols-2" }) => <div className={`grid gap-6 ${columns}`}>{children}</div>;

function Idea({ data, diabetes }) {
  const at20 = diabetes.outreach.find((row) => row.tested_percent === 20);
  const steps = [["Survey", `${number(data.rows)} people`], ["3 models", "BMI, diabetes, groups"], ["Server", "Checks answers, runs models"], ["App", "8 questions, 3 languages"]];
  return (
    <>
      <Grid columns="sm:grid-cols-3">
        <Big value={`${(at20.found_percent / 20).toFixed(1)}×`} name="more cases found" note="Testing 20 of 100 people, compared with chance" />
        <Big value="8" name="questions, not 21" note={`Precision-recall score ${diabetes.validation_comparison.at(-1).pr_auc.toFixed(2)}, against ${diabetes.all_questions.pr_auc.toFixed(2)} with all 21`} />
        <Big value="3" name="languages" note="English, Kannada and Hindi" />
      </Grid>
      <Card title="Who to test first" note="Measured on test data from the 2015 US survey.">
        <LineWithComparison data={[{ tested_percent: 0, found_percent: 0 }, ...diabetes.outreach]} x="tested_percent" y="found_percent" max={100} xTitle="People tested" label="Diabetes cases found" comparison="By chance" />
      </Card>
      <Card title="How it works">
        <ol className="grid gap-3 sm:grid-cols-4">{steps.map(([title, text], i) => <li key={title} className="rounded-xl border-2 border-charcoal bg-cream p-4"><p className="text-xl font-bold">{i + 1}. {title}</p><p>{text}</p></li>)}</ol>
      </Card>
    </>
  );
}

function Data({ data }) {
  return (
    <>
      <Grid columns="sm:grid-cols-3">
        <Big value={number(data.rows)} name="people" note="CDC phone survey, USA, 2015" />
        <Big value={`${data.diabetes_percent}%`} name="reported diabetes" note="In this file, prediabetes counts as no" />
        <Big value={data.missing_values} name="missing values" note={`${number(data.duplicate_rows)} repeated rows, kept on one side of the split`} />
      </Grid>
      <Grid>
        <Card title="Diabetes rises with age"><Columns label="Reported diabetes" xTitle="Age group starts at" unit="%" showLabels={false} data={data.diabetes_by_age.map((r) => ({ name: r.value === 1 ? "18" : String(20 + (r.value - 1) * 5), value: r.diabetes_percent }))} /></Card>
        <Card title="And with poorer health"><Columns label="Reported diabetes" xTitle="Self-rated health" unit="%" data={data.diabetes_by_general_health.map((r) => ({ name: t.health[r.value - 1], value: r.diabetes_percent }))} /></Card>
      </Grid>
    </>
  );
}

function Bmi({ bmi }) {
  const rows = [...bmi.validation_comparison.map((m) => [m.model, m]), ["Using all 20 questions", bmi.all_questions]];
  return (
    <>
      <Grid columns="sm:grid-cols-3">
        <Big value={bmi.test.mae.toFixed(2)} name="MAE" note={`Average error. Simple guess: ${bmi.test_baseline.mae.toFixed(2)}`} />
        <Big value={bmi.test.rmse.toFixed(2)} name="RMSE" note={`Big errors count more. Simple guess: ${bmi.test_baseline.rmse.toFixed(2)}`} />
        <Big value={bmi.test.r2.toFixed(2)} name="R²" note="0 is a simple guess, 1 is perfect" />
      </Grid>
      <Card title="Models compared" note={`Validation data. BMI is hard to predict from these questions, so the app shows a range. The range held the true BMI for ${Math.round(bmi.range_coverage_percent)}% of test people.`}>
        <Table label="BMI models compared" headings={["Model", "MAE", "RMSE", "R²"]} rows={rows.map(([name, m]) => [name === bmi.selected_model ? <strong key="s">{name} (used)</strong> : name, m.mae.toFixed(2), m.rmse.toFixed(2), Math.abs(m.r2).toFixed(2)])} />
      </Card>
    </>
  );
}

function Diabetes({ diabetes }) {
  const { test, threshold_options: options } = diabetes;
  const [index, setIndex] = useState(options.findIndex((o) => o.threshold === test.threshold));
  const line = options[index];
  const boxes = [["Correctly not flagged", test.true_negative, "bg-teal"], ["False alarm", test.false_positive, "bg-yellow"], ["Missed", test.false_negative, "bg-pink"], ["Found", test.true_positive, "bg-teal"]];
  const rows = [...diabetes.validation_comparison.map((m) => [m.model, m]), ["Using all 21 questions", diabetes.all_questions]];
  return (
    <>
      <Grid columns="grid-cols-2 lg:grid-cols-4">
        <Big value={percent(test.recall)} name="Recall" note="Cases we found" />
        <Big value={percent(test.precision)} name="Precision" note="Flags that were right" />
        <Big value={test.f1.toFixed(2)} name="F1" note="Balance of both" />
        <Big value={percent(test.accuracy)} name="Accuracy" note="Always saying no gives 86%, but finds nobody" />
      </Grid>
      <Grid>
        <Card title="Confusion matrix" note="Test data. We accept false alarms to miss fewer people.">
          <div className="grid grid-cols-2 gap-3">{boxes.map(([name, value, color]) => <div key={name} className={`rounded-xl border-2 border-charcoal p-4 text-center ${color}`}><p className="font-display text-2xl sm:text-3xl">{number(value)}</p><p className="font-bold">{name}</p></div>)}</div>
        </Card>
        <Card title="Move the line" note="Validation data. A higher line gives fewer false alarms but misses more people.">
          <label htmlFor="line" className="text-lg font-bold">Ask a doctor at {percent(line.threshold)} or more</label>
          <input id="line" type="range" min="0" max={options.length - 1} value={index} onChange={(e) => setIndex(Number(e.target.value))} aria-valuetext={percent(line.threshold)} className="my-4 h-8 w-full accent-rust" />
          <Rows label="Score" unit="%" max={100} height={130} data={[["Recall", line.recall], ["Precision", line.precision], ["Accuracy", line.accuracy]].map(([name, v]) => ({ name, value: Math.round(v * 100) }))} />
        </Card>
        <Card title="Can we trust the number?" note="On the dashed line, the estimate matches what people reported.">
          <LineWithComparison data={diabetes.calibration} x="estimated_percent" y="observed_percent" max={60} xTitle="Model's estimate" label="Reported diabetes" comparison="Perfect" />
        </Card>
        <Card title="Most useful questions" note="How much the score drops when we mix up one answer.">
          <Rows label="Drop in score" height={300} data={diabetes.importance.map((i) => ({ name: t.short[i.feature], value: Math.max(0, Number(i.drop.toFixed(3))) }))} />
        </Card>
      </Grid>
      <Card title="Models compared" note="Validation data. Higher AUC is better. Lower Brier is better.">
        <Table label="Diabetes models compared" headings={["Model", "Precision-recall AUC", "ROC AUC", "Brier"]} rows={rows.map(([name, m]) => [name === diabetes.selected_model ? <strong key="s">{name} (used)</strong> : name, m.pr_auc.toFixed(3), m.roc_auc.toFixed(3), m.brier.toFixed(4)])} />
      </Card>
    </>
  );
}

function Groups({ groups }) {
  const chosen = groups.comparison.find((row) => row.k === groups.selected_k);
  return (
    <>
      <Card title="The groups" note="Diabetes and age were not used to make the groups. We added them afterwards.">
        <Table label="Groups" headings={["Group", "People", "Reported diabetes", "Share of all diabetes", "Aged 65+"]} rows={groups.profiles.map((g) => [<span key="n" className="flex items-center gap-3 font-bold"><GroupPicture name={g.name} className="size-10 rounded-lg border-2" />{groupName(t, g.name)}</span>, `${g.share_percent.toFixed(1)}%`, `${g.diabetes_percent.toFixed(1)}%`, `${g.share_of_diabetes_percent.toFixed(1)}%`, `${g.aged_65_plus_percent.toFixed(1)}%`])} />
      </Card>
      <Card title="Why this number of groups?" note={`A health worker can plan with 3 to 5 groups. We chose ${groups.selected_k}, with a silhouette score of ${chosen.silhouette.toFixed(2)}. Groups overlap: they are patterns, not types of people.`}>
        <Table label="Group counts compared" headings={["Groups", "Silhouette", "Stability"]} rows={groups.comparison.map((row) => [row.k === groups.selected_k ? <strong key="k">{row.k} (used)</strong> : row.k, row.silhouette.toFixed(3), row.stability.toFixed(2)])} />
      </Card>
    </>
  );
}

function Fairness({ diabetes }) {
  const chart = (key) => diabetes.fairness.map((g) => ({ name: g.group, value: Math.round(g[key] * 100) }));
  return (
    <>
      <p className="card bg-pink text-xl font-bold">Not equal for everyone. It misses many cases in people under 45.</p>
      <Grid>
        <Card title="Cases found"><Rows label="Recall" unit="%" max={100} height={330} data={chart("recall")} /></Card>
        <Card title="False alarms"><Rows label="False alarm rate" unit="%" max={100} height={330} data={chart("false_alarm_rate")} /></Card>
      </Grid>
      <Card title="Limits">
        <ul className="list-disc space-y-1 pl-6 text-lg font-medium">
          <li>2015 US survey. Not tested on people in India.</li>
          <li>People reported their own answers.</li>
          <li>It shows who already reported diabetes. It cannot see the future or explain causes.</li>
          <li>Not a diagnosis. Not clinically validated.</li>
          <li>We built this with help from an AI assistant.</li>
        </ul>
      </Card>
    </>
  );
}

const TABS = { Idea, Data, BMI: Bmi, Diabetes, Groups, "Ethics and limits": Fairness };

export default function Judges() {
  const [tab, setTab] = useState("Idea");
  const { data, failed } = useResults();
  if (!data) return <Status failed={failed} />;
  const Current = TABS[tab];
  return (
    <div lang="en" className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <h1 className="text-4xl">For judges</h1>
      <div role="group" aria-label="Parts of the project" className="my-6 flex flex-wrap gap-2">
        {Object.keys(TABS).map((name) => <button key={name} type="button" aria-pressed={name === tab} onClick={() => setTab(name)} className="rounded-xl border-3 border-charcoal bg-paper px-4 py-2 font-bold aria-pressed:bg-charcoal aria-pressed:text-cream">{name}</button>)}
      </div>
      <div className="space-y-6"><Current {...data} /></div>
    </div>
  );
}
