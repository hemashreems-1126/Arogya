// The drawings used in the app. They are plain SVG, so they stay sharp and work offline.
const INK = "#1a1a1a";
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };

// One person. width makes the body wider, stick adds a walking stick.
export function Person({ woman = false, old = false, stick = false, color = "#f97028", skin = "#a86b43", width = 1, className = "" }) {
  const hair = old ? "#d9d4c5" : "#2b2320";
  const half = 15 * width;
  return (
    <svg viewBox="0 0 80 130" className={className} aria-hidden="true">
      <g {...LINE}>
        {woman && <circle cx="40" cy="9" r="6" fill={hair} />}
        <path d={woman ? `M40 40 L${40 - half} 50 L${40 - half - 5} 112 H${40 + half + 5} L${40 + half} 50Z` : `M${40 - half} 50 Q40 38 ${40 + half} 50 V92 H${40 - half}Z`} fill={color} />
        {woman && <path d={`M${40 - half} 50 L${40 + half + 3} 88`} stroke="#f3a20f" strokeWidth="7" />}
        {!woman && <path d={`M${40 - half + 2} 92 V118 H37 V96 H43 V118 H${40 + half - 2} V92Z`} fill="#fffaf0" />}
        <path d={`M${40 - half} 54 Q${40 - half - 9} 66 ${40 - half - 6} 80`} fill="none" stroke={skin} strokeWidth="6" />
        <path d={`M${40 + half} 54 Q${40 + half + 9} 66 ${40 + half + 6} 80`} fill="none" stroke={skin} strokeWidth="6" />
        <path d={woman ? "M32 112 V121 M48 112 V121" : "M31 119 V122 M49 119 V122"} strokeWidth="6" />
        {stick && <path d={`M${40 + half + 6} 74 V122`} fill="none" stroke="#7a4a23" strokeWidth="4" />}
        <circle cx="40" cy="25" r="14" fill={skin} />
        <path d="M26 25 Q25 10 40 10 Q55 10 54 25 Q48 17 40 17 Q32 17 26 25Z" fill={hair} />
        <path d="M35 27 V28 M45 27 V28" strokeWidth="3.4" />
        <path d="M36 33 Q40 36 44 33" fill="none" strokeWidth="2" />
      </g>
    </svg>
  );
}

// Five faces, from excellent (1) to poor (5)
export function Face({ level, className = "" }) {
  const bend = [14, 9, 4, -3, -10][level - 1];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#f3a20f" {...LINE} />
      <path d="M22 24 V28 M42 24 V28" {...LINE} strokeWidth="5" />
      <path d={`M19 ${42 - bend / 3} Q32 ${42 + bend} 45 ${42 - bend / 3}`} fill={level === 1 ? "#fffaf0" : "none"} {...LINE} />
    </svg>
  );
}

// People as small icons, with some filled in
export function PeopleGrid({ filled, total = 100, columns = 10, color = "#c2500f", label }) {
  const rows = Math.ceil(total / columns);
  return (
    <svg viewBox={`0 0 ${columns * 20} ${rows * 20}`} role="img" aria-label={label} className="w-full">
      {Array.from({ length: total }, (_, i) => (
        <g key={i} transform={`translate(${(i % columns) * 20 + 4} ${Math.floor(i / columns) * 20 + 1})`} fill={i < filled ? color : INK} opacity={i < filled ? 1 : 0.16}>
          <circle cx="6" cy="4" r="3.6" />
          <path d="M0.5 17v-3.5a5.5 5 0 0 1 11 0V17z" />
        </g>
      ))}
    </svg>
  );
}

const QUEUE = [
  { woman: true, old: true, stick: true, color: "#f97028", first: true },
  { old: true, color: "#f97028", width: 1.4, first: true },
  { woman: true, color: "#7cc6b8", skin: "#8a5534" },
  { color: "#f489a3", skin: "#c08457" },
  { woman: true, color: "#f3a20f" },
];

// The village scene on the home page. People who go first wear orange and stand in front.
export function VillageScene() {
  return (
    <div className="relative overflow-hidden rounded-3xl border-3 border-charcoal bg-teal shadow-hard" aria-hidden="true">
      <svg viewBox="0 0 600 360" className="block w-full">
        <g {...LINE}>
          <circle cx="500" cy="70" r="34" fill="#f3a20f" />
          <path d="M-10 230 Q110 120 240 210 Q360 110 610 220 V370 H-10Z" fill="#4f9d8d" />
          <path d="M-10 262 H610 V370 H-10Z" fill="#f3ecd2" />
          <path d="M30 150 L105 95 L180 150Z" fill="#c2500f" />
          <path d="M45 150 H165 V262 H45Z" fill="#fffaf0" />
          <path d="M112 200 H145 V262 H112Z" fill="#f489a3" />
          <path d="M77 172 V200 M63 186 H91" stroke="#c2500f" strokeWidth="9" />
          <path d="M556 262 V180" stroke="#7a4a23" strokeWidth="9" />
          <path d="M556 190 Q520 170 512 200 M556 188 Q592 165 604 196 M556 188 Q540 150 515 160 M556 188 Q575 145 600 152" fill="none" stroke="#1f6b5c" strokeWidth="9" />
        </g>
      </svg>
      <div className="absolute inset-x-[27%] bottom-[5%] flex w-[69%] items-end justify-between" style={{ insetInlineEnd: "auto" }}>
        {QUEUE.map((person, i) => <Person key={i} {...person} className="w-[19%]" />)}
      </div>
    </div>
  );
}
