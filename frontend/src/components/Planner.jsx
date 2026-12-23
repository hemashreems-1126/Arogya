// Compares two ways of choosing who gets a test. Numbers come from Member 2's test data.
import { useState } from "react";
import { useResults } from "../api.js";
import { fill } from "../text.js";
import { PeopleGrid } from "./Pictures.jsx";
import { Status, useText } from "./ui.jsx";

export default function Planner() {
  const t = useText();
  const { data, failed } = useResults();
  const [tests, setTests] = useState(20);
  if (!data) return <Status failed={failed} />;

  const total = Math.round(data.data.diabetes_percent); // people with diabetes in every 100
  const plan = data.diabetes.outreach.find((row) => row.tested_percent === tests);
  const choices = [
    { title: t.byChance, found: Math.round((total * tests) / 100), color: "#6b665c", style: "bg-paper" },
    { title: t.withApp, found: Math.round((total * plan.found_percent) / 100), color: "#c2500f", style: "bg-paper" },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card">
        <label htmlFor="tests" className="flex items-center justify-between gap-4 text-xl font-bold">{t.tests}<output className="font-display text-4xl">{tests}</output></label>
        <input id="tests" type="range" min="5" max="100" step="5" value={tests} onChange={(e) => setTests(Number(e.target.value))} className="mt-3 h-8 w-full accent-rust" />
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {choices.map(({ title, found, color, style }) => {
          const sentence = fill(t.found, { n: found, total });
          return (
            <div key={title} className={`card ${style}`}>
              <h3 className="text-2xl">{title}</h3>
              <div className="my-4"><PeopleGrid filled={found} total={total} columns={7} color={color} label={sentence} /></div>
              <p className="text-lg font-bold">{sentence}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
