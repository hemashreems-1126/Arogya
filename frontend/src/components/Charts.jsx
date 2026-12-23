// The charts on the judges page. Each one also offers its numbers as a table.
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const INK = "#1a1a1a";
const SERIES = "#c2500f";
const TICK = { fill: "#4a4640", fontSize: 13 };
const TOOLTIP = { contentStyle: { background: "#fff", border: `2px solid ${INK}`, borderRadius: 8 }, itemStyle: { color: INK } };

export function Table({ headings, rows, label }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left tabular-nums">
        <caption className="sr-only">{label}</caption>
        <thead><tr>{headings.map((h) => <th key={h} scope="col" className="border-b-2 border-charcoal px-2 py-2 align-bottom">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border-b border-charcoal/20 px-2 py-2">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Frame({ label, height, headings, rows, children }) {
  return (
    <figure>
      <div role="img" aria-label={label} style={{ height }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
      <details className="mt-2 text-sm"><summary className="w-fit font-bold underline underline-offset-4">Numbers</summary><Table headings={headings} rows={rows} label={label} /></details>
    </figure>
  );
}

// data: [{ name, value }]. Bars from left to right.
export function Columns({ data, label, xTitle, unit = "", showLabels = true }) {
  return (
    <Frame label={label} height={270} headings={[xTitle, label]} rows={data.map((d) => [d.name, `${d.value}${unit}`])}>
      <BarChart data={data} margin={{ top: 22, right: 8, left: 0, bottom: 22 }}>
        <CartesianGrid vertical={false} stroke={INK} strokeOpacity={0.12} />
        <XAxis dataKey="name" tick={TICK} tickLine={false} label={{ value: xTitle, position: "insideBottom", offset: -14, fill: INK }} />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={48} unit={unit} />
        <Tooltip {...TOOLTIP} cursor={{ fillOpacity: 0.06 }} formatter={(v) => [`${v}${unit}`, label]} />
        <Bar dataKey="value" fill={SERIES} radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false}>
          {showLabels && <LabelList dataKey="value" position="top" fill={INK} fontSize={13} formatter={(v) => `${v}${unit}`} />}
        </Bar>
      </BarChart>
    </Frame>
  );
}

// The same data as rows, for longer names
export function Rows({ data, label, unit = "", height = 260, max = "auto" }) {
  return (
    <Frame label={label} height={height} headings={["", label]} rows={data.map((d) => [d.name, `${d.value}${unit}`])}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }}>
        <XAxis type="number" hide domain={[0, max]} />
        <YAxis type="category" dataKey="name" width={135} tick={{ ...TICK, fill: INK }} tickLine={false} />
        <Tooltip {...TOOLTIP} cursor={{ fillOpacity: 0.06 }} formatter={(v) => [`${v}${unit}`, label]} />
        <Bar dataKey="value" fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false}>
          <LabelList dataKey="value" position="right" fill={INK} fontSize={13} formatter={(v) => `${v}${unit}`} />
        </Bar>
      </BarChart>
    </Frame>
  );
}

// The dashed line is a comparison: perfect calibration, or choosing by chance.
export function LineWithComparison({ data, x, y, label, xTitle, max, comparison }) {
  const ticks = [0, 1, 2, 3, 4].map((i) => (i * max) / 4);
  return (
    <Frame label={label} height={290} headings={[xTitle, label]} rows={data.map((d) => [`${d[x]}%`, `${d[y]}%`])}>
      <LineChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 22 }}>
        <CartesianGrid stroke={INK} strokeOpacity={0.12} />
        <XAxis type="number" dataKey={x} domain={[0, max]} ticks={ticks} tick={TICK} unit="%" label={{ value: xTitle, position: "insideBottom", offset: -14, fill: INK }} />
        <YAxis type="number" domain={[0, max]} ticks={ticks} tick={TICK} unit="%" width={52} />
        <ReferenceLine segment={[{ x: 0, y: 0 }, { x: max, y: max }]} stroke={INK} strokeDasharray="6 5" label={{ value: comparison, position: "insideBottomRight", fill: INK, fontSize: 13 }} />
        <Tooltip {...TOOLTIP} labelFormatter={(v) => `${xTitle}: ${v}%`} formatter={(v) => [`${v}%`, label]} />
        <Line dataKey={y} stroke={SERIES} strokeWidth={3} dot={{ r: 4, fill: SERIES }} isAnimationActive={false} />
      </LineChart>
    </Frame>
  );
}
