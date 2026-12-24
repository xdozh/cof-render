// Scenes v2: places / modern / festivals / devotional. Each scene = background (+ optional foreground) + default cast.
// Figures are drawn by CastLayer (cast.tsx) so per-line cast/props/action can recompose any place.
import React from "react";
import { C, Sunburst, NightSky, Battlefield, Lotus } from "./art";
import { Toran, RangoliFloor, TempleArch } from "./sets";
import { INK, ol } from "./people";
import { Flame } from "./cast";
import { KrishnaV2 } from "./krishna";
import { Shiva, Hanuman, Ganesha } from "./deities";

export type BgP = { t: number; local: number; e: number; d: string; dev?: string | null; header?: string; fonts: { poppins: string; tiro: string } };
export type SceneDef = { bg: React.FC<BgP>; fg?: React.FC<BgP>; cast: string[]; action?: string; props?: string[]; ground?: number; scale?: number; silhouette?: boolean };

const Full: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: z }}>{children}</svg>
);
const Sky: React.FC<{ id: string; stops: string[] }> = ({ id, stops }) => (
  <>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">{stops.map((s, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={s} />)}</linearGradient></defs>
    <rect width="1080" height="1920" fill={`url(#${id})`} />
  </>
);
const wave = (y: number, amp: number, k: number, ph: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x <= 1080; x += 60) d += ` L${x} ${(y + Math.sin(x * k + ph) * amp).toFixed(1)}`;
  return d + " L1080 1920 L0 1920 Z";
};
const cloud = (x: number, y: number, s: number, fill = "#FFF8EC", key?: React.Key) => (
  <path key={key} transform={`translate(${x} ${y}) scale(${s})`} d="M-120 30 Q-130 -10 -90 -14 Q-80 -60 -30 -50 Q0 -90 50 -60 Q100 -70 100 -20 Q140 -10 126 30 Z" fill={fill} {...ol} strokeWidth={3 / s} />
);
const stars = (n: number, t: number, maxY = 1000) => [...Array(n)].map((_, i) => <circle key={`s${i}`} cx={(i * 197) % 1080} cy={(i * 331) % maxY} r={(i % 3) + 1} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />);
const birds = (t: number, y: number, n = 4) => [...Array(n)].map((_, i) => {
  const x = ((t * 60 + i * 180) % 1300) - 100, yy = y + i * 30 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 8 + i) * 8;
  return <path key={`b${i}`} d={`M${x - 20} ${yy - f} Q${x - 8} ${yy - 4} ${x} ${yy} Q${x + 8} ${yy - 4} ${x + 20} ${yy - f}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
});
const snow = (t: number, n = 26) => [...Array(n)].map((_, i) => <circle key={`n${i}`} cx={(i * 211) % 1080 + Math.sin(t + i) * 20} cy={((t * (40 + (i % 4) * 15) + i * 173) % 1920)} r={3 + (i % 3)} fill="#fff" opacity=".8" />);
const hut = (x: number, y: number, s: number, key?: React.Key) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-90" y="-80" width="180" height="110" fill="#C98B5A" {...ol} />
    <rect x="-24" y="-40" width="48" height="70" fill="#5A2A14" {...ol} />
    <path d="M-120 -70 L0 -170 L120 -70 Z" fill="#D9A441" {...ol} />
    {[-80, -40, 0, 40, 80].map((k) => <path key={k} d={`M${k * 0.3} -160 L${k} -76`} stroke="#A9781E" strokeWidth="4" />)}
    <path d="M-60 -10 L60 -10" stroke="#fff" strokeWidth="5" strokeDasharray="6 10" opacity=".6" />
  </g>
);
const tree = (x: number, y: number, s: number, c = "#2E7D4F", key?: React.Key) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14 0 L-10 -120 L10 -120 L14 0 Z" fill="#6B3A1E" {...ol} />
    {[[-50, -150, 60], [40, -160, 64], [0, -210, 70], [-20, -120, 50], [40, -110, 46]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i === 2 ? c : "#3C9A5F"} {...ol} />)}
  </g>
);
const frame = (x: number, y: number, d: string, t: number, dim = false) => (
  // small framed deity picture for modern rooms
  <div style={{ position: "absolute", left: x, top: y, width: 170, height: 220, background: "#FFF3D6", border: `10px solid ${C.goldDeep}`, outline: `3px solid ${INK}`, borderRadius: 6, overflow: "hidden", opacity: dim ? 0.75 : 1 }}>
    <div style={{ position: "absolute", left: 30, top: 6, width: 90, height: 190 }}><MiniDeity d={d} t={t} /></div>
  </div>
);
export const MiniDeity: React.FC<{ d: string; t: number; glow?: number }> = ({ d, t, glow = 0.5 }) =>
  d === "shiva" ? <Shiva t={t} glow={glow} /> : d === "hanuman" ? <Hanuman t={t} glow={glow} /> : d === "ganesha" ? <Ganesha t={t} glow={glow} /> : <KrishnaV2 t={t} glow={glow} />;
const glowDisc = (id: string, x: number, y: number, r: number, c: string, o = 0.8) => (
  <>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>
);

// ---------------- places ----------------
const kailash: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="kaS" stops={["#18264F", "#5B5FA8", "#C9A6D8", "#F6C9A0"]} />
    {stars(24, t, 600)}
    {glowDisc("kaG", 540, 620, 520, "#FFF3D6", 0.55)}
    <path d="M-40 1300 L180 860 L300 980 L420 760 L520 1300 Z" fill="#8A88C4" {...ol} />
    <path d="M560 1300 L760 820 L860 940 L1120 760 L1120 1300 Z" fill="#8A88C4" {...ol} />
    <path d="M150 1340 L540 420 L930 1340 Z" fill="#EEF2FF" {...ol} />
    <path d="M540 420 L930 1340 L640 1340 Q600 900 540 420 Z" fill="#AEB8E2" />
    <path d="M330 900 L380 960 L430 910 L490 990 L540 930 L600 1000 L660 920 L720 980 L760 930" stroke="#AEB8E2" strokeWidth="10" fill="none" />
    <path d="M540 420 L540 1340 M420 700 L540 800 L660 700" stroke="#C8D0F0" strokeWidth="6" fill="none" opacity=".7" />
    {[0, 1, 2].map((i) => cloud(((t * 25 + i * 420) % 1500) - 200, 980 + i * 90, 1.1 + i * 0.2, "#F4F0FF", i))}
    <path d="M-20 1360 Q300 1260 540 1320 Q800 1260 1100 1360 L1100 1920 L-20 1920 Z" fill="#6E6A9E" {...ol} />
    <path d="M-20 1360 Q300 1260 540 1320 Q800 1260 1100 1360 L1100 1400 Q800 1310 540 1370 Q300 1310 -20 1410 Z" fill="#fff" />
    {snow(t)}
  </Full>
);

const ocean: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="ocS" stops={["#1D3F7A", "#4F86C6", "#F7C27A", "#F79A5A"]} />
    {glowDisc("ocG", 800, 1040, 300, "#FFE3A0")}
    <circle cx="800" cy="1040" r="110" fill="#FFD27A" {...ol} />
    {[0, 1].map((i) => cloud(((t * 18 + i * 600) % 1500) - 200, 520 + i * 200, 1.4, "#FFE9D0", i))}
    <path d="M900 1060 L950 990 L980 1020 L1010 960 L1060 1060 Z" fill="#6A3A5A" opacity=".7" />
    {birds(t, 640)}
    {[["#2E6FB0", 1050, 10, 0.012, 1], ["#2A5E9E", 1180, 16, 0.010, 1.4], ["#214D88", 1330, 22, 0.008, 1.9], ["#183C70", 1500, 28, 0.007, 2.4]].map(([c, y, a, k, sp], i) => (
      <g key={i}>
        <path d={wave(y as number, a as number, k as number, t * (sp as number))} fill={c as string} {...ol} strokeWidth={2.5} />
        {[...Array(5)].map((_, j) => <path key={j} d={`M${((j * 240 + t * 40 * (sp as number)) % 1200) - 60} ${(y as number) + 30} q20 -10 40 0`} stroke="#CFE6FF" strokeWidth="4" fill="none" opacity=".7" strokeLinecap="round" />)}
      </g>
    ))}
  </Full>
);

const lanka: React.FC<BgP> = ({ t }) => {
  const towers = [[180, 760, 90], [320, 640, 110], [470, 540, 130], [640, 600, 120], [800, 700, 100], [930, 800, 80]];
  return (
    <Full>
      <Sky id="laS" stops={["#0B0826", "#2A1450", "#5A2058"]} />
      {stars(40, t, 800)}
      <circle cx="200" cy="420" r="80" fill="#FFF3CF" /><circle cx="226" cy="404" r="70" fill="#2A1450" opacity=".0" />
      <path d="M40 1240 Q200 1080 540 1060 Q880 1080 1040 1240 Z" fill="#3A1E3A" {...ol} />
      {towers.map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x - w / 2} y={y} width={w} height={1150 - y} fill="#E3A93C" {...ol} />
          <rect x={x + w / 6} y={y} width={w / 3} height={1150 - y} fill="#B5781E" opacity=".5" />
          <path d={`M${x - w / 2 - 8} ${y} Q${x - w / 2} ${y - w * 0.9} ${x} ${y - w * 1.2} Q${x + w / 2} ${y - w * 0.9} ${x + w / 2 + 8} ${y} Z`} fill={C.gold} {...ol} />
          <path d={`M${x} ${y - w * 1.2} L${x} ${y - w * 1.6} L${x + 40 + Math.sin(t * 4 + i) * 8} ${y - w * 1.5} L${x} ${y - w * 1.42}`} fill="#D62839" stroke={INK} strokeWidth="2" />
          {[0, 1, 2].map((k) => <rect key={k} x={x - 12} y={y + 50 + k * 90} width="24" height="40" rx="12" fill="#FFD23F" opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i + k))} {...ol} strokeWidth={2} />)}
          {i % 2 === 1 && Flame(x - w / 3, y + 10, 1.4, t, i)}
        </g>
      ))}
      <path d="M60 1150 L1020 1150 L1020 1240 L60 1240 Z" fill="#C98B1E" {...ol} />
      {[...Array(16)].map((_, i) => <rect key={i} x={70 + i * 60} y="1120" width="34" height="34" fill="#C98B1E" {...ol} />)}
      <path d={wave(1250, 8, 0.02, t)} fill="#1A1440" />
      {[...Array(6)].map((_, i) => <rect key={i} x={160 + i * 150} y={1290 + (i % 2) * 60} width="70" height="8" rx="4" fill="#FFD23F" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
    </Full>
  );
};

const vrindavan: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="vrS" stops={["#7EC8E3", "#F9D98A", "#F7A86A"]} />
    {[0, 1].map((i) => cloud(((t * 15 + i * 640) % 1500) - 200, 460 + i * 160, 1.2, "#FFF8EC", i))}
    <path d="M-20 1080 Q200 960 420 1040 Q700 930 1100 1060 L1100 1200 L-20 1200 Z" fill="#7DB36A" {...ol} />
    <path d="M-20 1160 L1100 1160 L1100 1340 L-20 1340 Z" fill="#3E86C6" {...ol} />
    {[...Array(7)].map((_, i) => <path key={i} d={`M${((i * 170 + t * 30) % 1200) - 60} ${1200 + (i % 3) * 40} q30 -10 60 0`} stroke="#CFE6FF" strokeWidth="5" fill="none" strokeLinecap="round" />)}
    {[[200, 1250], [880, 1220]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y + Math.sin(t + i) * 4})`}><ellipse rx="40" ry="10" fill={C.green} {...ol} strokeWidth={2} /><path d="M-16 -2 Q0 -36 16 -2 Z" fill="#FF8FB1" {...ol} strokeWidth={2} /></g>)}
    <path d="M-20 1320 Q540 1290 1100 1320 L1100 1920 L-20 1920 Z" fill="#5DA34E" {...ol} />
    {[...Array(14)].map((_, i) => <path key={i} d={`M${40 + i * 78} 1400 q6 -30 12 0 q6 -24 12 0`} stroke="#3E7D36" strokeWidth="5" fill="none" />)}
    {/* kadamba tree */}
    <g transform={`rotate(${Math.sin(t * 0.8) * 0.8} 150 1340)`}>
      <path d="M110 1340 Q130 1000 120 700 L180 700 Q170 1000 200 1340 Z" fill="#6B3A1E" {...ol} />
      {[[60, 640, 150], [240, 600, 160], [140, 480, 170], [0, 800, 110], [300, 760, 120]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#2E7D4F" : "#3C9A5F"} {...ol} />)}
      {[[40, 600], [180, 520], [260, 660], [100, 760], [300, 560], [10, 720]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="16" fill="#FFB703" {...ol} strokeWidth={2} />)}
    </g>
    {[0, 1, 2].map((i) => { const p = (t * 0.4 + i / 3) % 1; return <text key={i} x={600 + p * 200 + i * 30} y={760 - p * 300} fontSize="64" fill={C.maroon} opacity={1 - p}>♪</text>; })}
  </Full>
);

const ashram: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="asS" stops={["#FCEBB6", "#D8E8A8", "#9CC98A"]} />
    {[...Array(7)].map((_, i) => tree(80 + i * 160, 1150 - (i % 2) * 40, 1.3 + (i % 3) * 0.2, "#2F6E45", i))}
    {hut(880, 1180, 1.1)}
    <path d="M-20 1180 Q540 1130 1100 1180 L1100 1920 L-20 1920 Z" fill="#A9864E" {...ol} />
    <path d="M300 1920 Q480 1500 540 1180 Q600 1500 780 1920 Z" fill="#C2A36A" />
    {[0, 1, 2].map((i) => { const p = (t * 0.25 + i / 3) % 1; return <circle key={i} cx={540 + Math.sin(p * 6 + i) * 40} cy={1250 - p * 600} r={30 + p * 50} fill="#fff" opacity={0.35 * (1 - p)} />; })}
    {birds(t, 520, 3)}
  </Full>
);

const ganga_ghat: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="ggS" stops={["#2B1650", "#8A3A6A", "#F08A4A", "#FFC46A"]} />
    {[[150, 880, 70], [300, 860, 90], [480, 840, 110], [660, 870, 80], [820, 850, 100], [960, 890, 60]].map(([x, y, w], i) => (
      <g key={i} fill="#4A2050"><rect x={x - w / 2} y={y} width={w} height={1020 - y} /><path d={`M${x - w / 2} ${y} Q${x} ${y - w * 1.6} ${x + w / 2} ${y} Z`} /><circle cx={x} cy={y + 40} r="6" fill="#FFD23F" /></g>
    ))}
    <rect x="0" y="1000" width="1080" height="30" fill="#4A2050" />
    <path d="M0 1030 L1080 1030 L1080 1440 L0 1440 Z" fill="#3A3A80" />
    {[...Array(8)].map((_, i) => <rect key={i} x={((i * 150 + t * 20) % 1200) - 60} y={1060 + (i % 4) * 90} width="90" height="6" rx="3" fill="#FFB060" opacity=".45" />)}
    {[...Array(9)].map((_, i) => {
      const x = ((i * 137 + t * 22) % 1240) - 80, y = 1100 + ((i * 73) % 300) + Math.sin(t * 2 + i) * 5;
      return <g key={i}><path d={`M${x - 26} ${y} Q${x} ${y + 22} ${x + 26} ${y} Z`} fill="#B5542C" {...ol} strokeWidth={2} />{Flame(x, y, 0.8, t, i)}</g>;
    })}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="-10" y={1440 + i * 96} width="1100" height="96" fill={i % 2 ? "#C9A27A" : "#B88E66"} stroke={INK} strokeWidth="3" />)}
    {[120, 960].map((x, j) => (
      <g key={x}>
        <rect x={x - 8} y="1240" width="16" height="200" fill={C.goldDeep} {...ol} />
        {[0, 1, 2].map((k) => <rect key={k} x={x - 60 + k * 10} y={1270 + k * 50} width={120 - k * 20} height="14" rx="6" fill={C.gold} {...ol} strokeWidth={2} />)}
        {[...Array(5)].map((_, k) => Flame(x - 50 + k * 25, 1268, 0.9, t, k + j * 5))}
      </g>
    ))}
  </Full>
);

const palace: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="paS" stops={["#5A1420", "#8E2433", "#6A1420"]} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path d={`M${80 + i * 330} 1300 L${80 + i * 330} 640 Q${80 + i * 330 + 125} 420 ${80 + i * 330 + 250} 640 L${80 + i * 330 + 250} 1300 Z`} fill="#3A0A14" {...ol} />
        <path d={`M${110 + i * 330} 1300 L${110 + i * 330} 660 Q${80 + i * 330 + 125} 480 ${80 + i * 330 + 220} 660 L${80 + i * 330 + 220} 1300`} fill="none" stroke={C.gold} strokeWidth="6" strokeDasharray="4 14" />
      </g>
    ))}
    {[40, 370, 700, 1040].map((x) => (
      <g key={x}><rect x={x - 30} y="460" width="60" height="880" fill={C.gold} {...ol} /><rect x={x - 44} y="440" width="88" height="40" fill={C.goldDeep} {...ol} /><rect x={x - 12} y="480" width="12" height="860" fill={C.goldDeep} opacity=".5" /></g>
    ))}
    <rect x="0" y="300" width="1080" height="120" fill="#4A0F18" {...ol} />
    {[...Array(12)].map((_, i) => <path key={i} d={`M${i * 90} 420 Q${i * 90 + 45} 470 ${i * 90 + 90} 420 Z`} fill={C.gold} {...ol} strokeWidth={2} />)}
    {[200, 880].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(t * 1.2 + i) * 3} ${x} 420)`}>
        <path d={`M${x} 420 L${x} 560`} stroke={C.goldDeep} strokeWidth="4" />
        <path d={`M${x - 40} 560 L${x + 40} 560 L${x + 20} 610 L${x - 20} 610 Z`} fill={C.gold} {...ol} />
        {Flame(x, 556, 1, t, i)}
      </g>
    ))}
    {/* throne */}
    <path d="M300 1340 L330 700 Q540 560 750 700 L780 1340 Z" fill={C.gold} {...ol} />
    <path d="M360 1340 L380 740 Q540 640 700 740 L720 1340 Z" fill="#B3202E" {...ol} />
    <circle cx="540" cy="700" r="70" fill="#1F4FBF" {...ol} /><circle cx="540" cy="700" r="40" fill={C.green} {...ol} />
    <path d="M200 1340 L880 1340 L1080 1920 L0 1920 Z" fill="#B88E66" {...ol} />
    <path d="M420 1340 L660 1340 L820 1920 L260 1920 Z" fill="#B3202E" {...ol} />
    <path d="M440 1340 L640 1340 L790 1920 L290 1920 Z" fill="none" stroke={C.gold} strokeWidth="6" />
  </Full>
);

const village: React.FC<BgP> = ({ t, local }) => (
  <Full>
    <Sky id="viS" stops={["#8EC5E8", "#FFE0A6", "#FFB070"]} />
    {glowDisc("viG", 540, 1000, 420, "#FFF1B0", 0.9)}
    <circle cx="540" cy={1010 - Math.min(local, 6) * 6} r="130" fill="#FFC94A" {...ol} />
    {birds(t, 560)}
    {cloud(((t * 15) % 1500) - 200, 600, 1.2, "#FFF4E0")}
    <path d="M-20 1060 Q250 940 520 1040 Q800 950 1100 1050 L1100 1920 L-20 1920 Z" fill="#7DB36A" {...ol} />
    <path d="M-20 1140 Q540 1080 1100 1140 L1100 1260 Q540 1200 -20 1260 Z" fill="#E9C13A" {...ol} />
    <path d="M-20 1260 Q540 1200 1100 1260 L1100 1920 L-20 1920 Z" fill="#5DA34E" {...ol} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${i * 140 - 40} 1920 L${400 + i * 35} 1270`} stroke="#4A8A3E" strokeWidth="5" />)}
    {hut(150, 1180, 0.9)}{hut(930, 1170, 0.8)}
    {tree(280, 1150, 0.9, "#2E7D4F")}
    {[0, 1].map((i) => { const p = (t * 0.3 + i / 2) % 1; return <circle key={i} cx={150 + p * 30} cy={1010 - p * 200} r={16 + p * 26} fill="#fff" opacity={0.5 * (1 - p)} />; })}
  </Full>
);

const temple: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="teS" stops={["#5A3420", "#7A4A2A", "#4A2814"]} />
    {[...Array(6)].map((_, i) => <rect key={i} x="0" y={340 + i * 180} width="1080" height="10" fill="#3A1E0E" opacity=".5" />)}
    <path d="M220 1340 L220 620 Q540 300 860 620 L860 1340 Z" fill="#C98B5A" {...ol} />
    <path d="M280 1340 L280 660 Q540 400 800 660 L800 1340 Z" fill="#2A120A" {...ol} />
    {glowDisc("teG", 540, 880, 380, "#FFC46A", 0.75)}
    {[...Array(9)].map((_, i) => { const a = Math.PI * (0.1 + (i / 8) * 0.8); return <circle key={i} cx={540 - Math.cos(a) * 300} cy={650 - Math.sin(a) * 240 + 20} r="14" fill="#D62839" stroke={C.gold} strokeWidth="4" />; })}
    {[250, 830].map((x) => <g key={x}>{[...Array(9)].map((_, k) => <circle key={k} cx={x} cy={700 + k * 60} r="17" fill={k % 2 ? "#FF8A00" : "#FFB703"} stroke="#C2570C" strokeWidth="2" />)}</g>)}
    {[[100, 1], [980, -1]].map(([x, s], i) => (
      <g key={i} transform={`rotate(${Math.sin(t * 2 + i) * 8 * s} ${x} 300)`}>
        <path d={`M${x} 300 L${x} 520`} stroke={INK} strokeWidth="4" />
        <path d={`M${x - 50} 600 Q${x - 46} 520 ${x} 516 Q${x + 46} 520 ${x + 50} 600 Z`} fill={C.gold} {...ol} />
        <circle cx={x} cy="608" r="12" fill={C.goldDeep} {...ol} />
      </g>
    ))}
    {[110, 970].map((x, j) => (
      <g key={x}>
        <rect x={x - 14} y="900" width="28" height="440" fill={C.goldDeep} {...ol} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={x - 70 + k * 12} y={940 + k * 90} width={140 - k * 24} height="14" rx="6" fill={C.gold} {...ol} strokeWidth={2} />)}
        {[0, 1, 2, 3].map((k) => [...Array(4 - k)].map((_, m) => Flame(x - 54 + k * 12 + m * (108 - k * 24) / Math.max(1, 3 - k), 938 + k * 90, 0.7, t, k * 5 + m + j * 20)))}
      </g>
    ))}
    <path d="M-20 1340 L1100 1340 L1100 1920 L-20 1920 Z" fill="#8E5A3A" {...ol} />
    <rect x="340" y="1300" width="400" height="60" fill="#E8D8B8" {...ol} />
  </Full>
);

const cosmos: React.FC<BgP> = ({ t }) => (
  <Full>
    <defs><radialGradient id="coS" cx=".5" cy=".42"><stop offset="0" stopColor="#4A2A8A" /><stop offset=".5" stopColor="#1A0E40" /><stop offset="1" stopColor="#05030F" /></radialGradient></defs>
    <rect width="1080" height="1920" fill="url(#coS)" />
    {glowDisc("coN1", 220, 500, 380, "#C04A9A", 0.35)}{glowDisc("coN2", 880, 1200, 420, "#2A8AC0", 0.3)}
    {stars(70, t, 1920)}
    <g transform={`translate(540 860) rotate(${t * 6})`}>
      {[0, 1, 2, 3].map((k) => <ellipse key={k} rx={500 - k * 90} ry={150 - k * 26} fill="none" stroke={["#F6C453", "#FF8FB1", "#7FC8FF", "#FFF3D6"][k]} strokeWidth="6" opacity=".35" transform={`rotate(${k * 40})`} />)}
    </g>
    <g transform={`translate(860 460)`}><circle r="70" fill="#E07A4A" {...ol} /><path d="M-70 -10 Q0 20 70 -10" stroke="#B3502A" strokeWidth="10" fill="none" /><ellipse rx="120" ry="24" fill="none" stroke="#F6C453" strokeWidth="8" transform="rotate(-15)" /></g>
    <circle cx="180" cy="1160" r="40" fill="#7FC8FF" {...ol} /><circle cx="168" cy="1150" r="12" fill="#5AA0D0" />
  </Full>
);
const cosmosFg: React.FC<BgP> = ({ t }) => <div style={{ position: "absolute", left: 290, top: 1180, width: 500, height: 250, zIndex: 15 }}><Lotus t={t} /></div>;

const mountain_cave: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="mcS" stops={["#8EC5E8", "#FCE3B0", "#F7B27A"]} />
    <path d="M200 1100 L420 640 L540 780 L700 560 L900 1100 Z" fill="#B8B8E0" {...ol} />
    <path d="M700 560 L760 680 L700 660 L650 700 Z M420 640 L460 720 L410 710 Z" fill="#fff" {...ol} strokeWidth={2} />
    <path d="M100 1100 Q540 1000 980 1100 L980 1300 L100 1300 Z" fill="#7DB36A" />
    <defs><linearGradient id="mcB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFF3C4" stopOpacity=".55" /><stop offset="1" stopColor="#FFF3C4" stopOpacity="0" /></linearGradient></defs>
    {/* cave rock frame with opening */}
    <path fillRule="evenodd" d="M0 0 H1080 V1920 H0 Z M540 300 Q860 320 880 760 Q890 1140 780 1300 L300 1300 Q190 1140 200 760 Q220 320 540 300 Z" fill="#4A3424" {...ol} />
    <path d="M0 0 H200 Q150 600 220 1300 L0 1300 Z" fill="#3A281A" opacity=".6" />
    <path d="M300 1300 L780 1300 L960 1920 L120 1920 Z" fill="url(#mcB)" />
    <path d="M-20 1300 L1100 1300 L1100 1920 L-20 1920 Z" fill="#5A4030" {...ol} opacity=".85" />
    {[...Array(14)].map((_, i) => <circle key={i} cx={320 + ((i * 97) % 440) + Math.sin(t + i) * 14} cy={1340 + ((t * 20 + i * 61) % 500)} r="3" fill="#FFF3C4" opacity=".6" />)}
  </Full>
);

const battlefieldBg: React.FC<BgP> = ({ t }) => <Battlefield t={t} />;
const nightBg: React.FC<BgP> = ({ t }) => <NightSky t={t} />;
const krishnaBg: React.FC<BgP> = ({ t }) => <><Sunburst t={t} a={C.saffron} b={C.gold} /><TempleArch t={t} /><Toran t={t} y={250} /></>;
const shlokaBg: React.FC<BgP> = ({ t, dev, fonts, e }) => (
  <>
    <Sunburst t={t} a="#2A1050" b="#6A3DB8" rays={36} />
    <div style={{ position: "absolute", left: 60, top: 330, width: 960, height: 300, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", opacity: e }}>
      <span style={{ fontFamily: fonts.tiro, fontSize: (dev ?? "").length > 60 ? 58 : 86, whiteSpace: "pre-line", color: C.yellow, lineHeight: 1.35, textShadow: `0 0 30px ${C.saffron}` }}>{dev}</span>
    </div>
  </>
);

// ---------------- modern ----------------
const room = (id: string, a: string, b: string) => <Sky id={id} stops={[a, b]} />;
const modern_desk: React.FC<BgP> = ({ t, d }) => (
  <>
    <Full>
      {room("mdS", "#1E1E3A", "#2E2A52")}
      <rect x="60" y="420" width="380" height="520" fill="#0C1030" {...ol} strokeWidth={8} />
      {[[80, 700, 70], [160, 620, 60], [230, 680, 80], [320, 580, 70], [380, 720, 50]].map(([x, y, w], i) => (
        <g key={i}><rect x={x} y={y} width={w} height={940 - y} fill="#1A2048" />{[...Array(5)].map((_, k) => <rect key={k} x={x + 10 + (k % 2) * 28} y={y + 20 + k * 40} width="14" height="16" fill="#FFD23F" opacity={(i + k) % 3 ? 0.8 : 0.2} />)}</g>
      ))}
      <circle cx="370" cy="500" r="34" fill="#FFF3CF" />
      <path d="M250 420 L250 940 M60 680 L440 680" stroke="#3A3A5A" strokeWidth="8" />
      <circle cx="820" cy="560" r="90" fill="#FFF3D6" {...ol} strokeWidth={6} />
      <path d={`M820 560 L820 500 M820 560 L${820 + Math.cos(t) * 50} ${560 + Math.sin(t) * 50}`} stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </Full>
    {frame(640, 740, d, t, true)}
  </>
);
const deskFg: React.FC<BgP> = ({ t }) => (
  <Full z={18}>
    {glowDisc("dkG", 540, 1120, 300, "#8CC8FF", 0.35)}
    <path d="M-20 1240 L1100 1240 L1100 1920 L-20 1920 Z" fill="#6B3E26" {...ol} />
    <rect x="-20" y="1240" width="1120" height="30" fill="#8B5A3A" {...ol} />
    <path d="M370 1240 L400 1060 L680 1060 L710 1240 Z" fill="#9AA0B4" {...ol} />
    <circle cx="540" cy="1150" r="22" fill="#fff" opacity=".8" />
    <g transform="translate(160 1240)"><path d="M-40 0 L-34 -90 L34 -90 L40 0 Z" fill="#FFF3D6" {...ol} /><path d="M34 -70 Q64 -60 34 -30" stroke={INK} strokeWidth="6" fill="none" />
      {[0, 1].map((i) => <path key={i} d={`M${-12 + i * 22} -100 q${Math.sin(t * 2 + i) * 12} -30 0 -60`} stroke="#fff" strokeWidth="5" fill="none" opacity=".5" strokeLinecap="round" />)}</g>
    <g transform="translate(900 1240)"><rect x="-40" y="-14" width="80" height="14" fill="#333" {...ol} /><path d="M0 -14 L-40 -200 L40 -260" stroke="#333" strokeWidth="10" fill="none" /><path d="M10 -280 L90 -230 L40 -190 Z" fill={C.gold} {...ol} /></g>
    <rect x="760" y="1200" width="120" height="40" fill="#fff" {...ol} transform="rotate(-6 820 1220)" />
  </Full>
);
const modern_phone: React.FC<BgP> = ({ t, local, d }) => (
  <>
    <Full>
      {room("mpS", "#161430", "#2A2450")}
      <rect x="640" y="380" width="340" height="420" fill="#0C0E28" {...ol} strokeWidth={8} />
      <circle cx="860" cy="480" r="40" fill="#FFF3CF" />
      {stars(10, t, 300).map((s, i) => <g key={i} transform="translate(650 400) scale(.3)">{s}</g>)}
      {[0, 1, 2, 3, 4].map((i) => {
        const s = Math.min(1, Math.max(0, (local - 0.4 - i * 0.5) * 4));
        const x = [120, 700, 160, 760, 420][i], y = [520, 900, 820, 1100, 420][i];
        return (
          <g key={i} transform={`translate(${x} ${y + Math.sin(t * 2 + i) * 8}) scale(${s})`}>
            <rect x="-90" y="-36" width="180" height="72" rx="20" fill="#fff" {...ol} />
            <circle cx="-54" cy="0" r="20" fill={["#E5484D", "#3E6FA8", "#2EC27E", "#F28C28", "#7B2CBF"][i]} />
            <rect x="-24" y="-14" width="90" height="10" rx="5" fill="#9AA0B4" /><rect x="-24" y="6" width="60" height="10" rx="5" fill="#C8CCDA" />
            <circle cx="84" cy="-30" r="16" fill="#E5484D" {...ol} strokeWidth={2} /><text x="84" y="-24" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{i + 3}</text>
          </g>
        );
      })}
    </Full>
    {frame(70, 1000, d, t, true)}
  </>
);
const sofaFg: React.FC<BgP> = () => (
  <Full z={18}>
    <rect x="40" y="1250" width="1000" height="200" rx="40" fill="#8E2433" {...ol} />
    <rect x="0" y="1150" width="110" height="320" rx="40" fill="#7A1F2B" {...ol} /><rect x="970" y="1150" width="110" height="320" rx="40" fill="#7A1F2B" {...ol} />
    <path d="M-20 1450 L1100 1450 L1100 1920 L-20 1920 Z" fill="#6B3E26" />
    <rect x="200" y="1490" width="680" height="200" rx="20" fill="#B5542C" opacity=".6" />
  </Full>
);
const modern_family: React.FC<BgP> = ({ t, d }) => (
  <>
    <Full>
      {room("mfS", "#F4D9A8", "#E8BE84")}
      {[...Array(6)].map((_, i) => <path key={i} d={`M${i * 200 + 60} 300 l20 30 l-20 30 l-20 -30 Z`} fill="#E0A85E" opacity=".6" />)}
      <rect x="0" y="1000" width="1080" height="200" fill="#5A1420" opacity=".85" />
      <rect x="60" y="1000" width="960" height="180" rx="40" fill="#A32A3C" {...ol} />
      <g transform="translate(940 700)"><rect x="-6" y="0" width="12" height="300" fill="#333" /><path d="M-60 0 L60 0 L40 -90 L-40 -90 Z" fill="#FFE7A8" {...ol} />{glowDisc("mfL", 0, -40, 160, "#FFE7A8", 0.5)}</g>
      <rect x="440" y="700" width="200" height="22" fill="#8B5A3A" {...ol} />
      {Flame(540, 694, 0.9, t)}
    </Full>
    {frame(455, 440, d, t)}
    <div style={{ position: "absolute", left: 445, top: 420, width: 190, height: 260 }}><svg viewBox="0 0 200 200" width="100%" height="100%">{[...Array(11)].map((_, i) => { const a = Math.PI * (0.1 + (i / 10) * 0.8); return <circle key={i} cx={100 - Math.cos(a) * 95} cy={10 + Math.sin(a) * 40} r="9" fill={i % 2 ? "#FF8A00" : "#FFB703"} stroke="#C2570C" strokeWidth="2" />; })}</svg></div>
  </>
);
const modern_morning: React.FC<BgP> = ({ t, d, local }) => (
  <>
    <Full>
      {room("mmS", "#F6E2C0", "#EBC898")}
      <defs><linearGradient id="mmW" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8EC5E8" /><stop offset=".7" stopColor="#FFE0A6" /><stop offset="1" stopColor="#FFB070" /></linearGradient></defs>
      <rect x="220" y="360" width="640" height="720" fill="url(#mmW)" {...ol} strokeWidth={10} />
      <circle cx="540" cy={980 - Math.min(local, 6) * 10} r="90" fill="#FFC94A" {...ol} />
      <path d="M220 1000 Q400 940 540 990 Q700 930 860 1000 L860 1080 L220 1080 Z" fill="#7DB36A" />
      {birds(t, 520, 3)}
      <path d="M540 360 L540 1080 M220 720 L860 720" stroke="#FFF8EC" strokeWidth="12" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${300 + i * 110} 1080 L${200 + i * 170} 1920`} stroke="#FFF1B0" strokeWidth="60" opacity={0.12 + 0.05 * Math.sin(t + i)} />)}
      <path d="M140 300 Q240 700 180 1120 L60 1120 L60 300 Z M940 300 Q840 700 900 1120 L1020 1120 L1020 300 Z" fill="#C2477A" {...ol} />
      <rect x="40" y="290" width="1000" height="22" rx="10" fill="#8B5A3A" {...ol} />
    </Full>
    {frame(880, 1140, d, t)}
  </>
);
const bedFg: React.FC<BgP> = ({ t }) => (
  <Full z={18}>
    <path d="M-20 1300 Q540 1250 1100 1300 L1100 1920 L-20 1920 Z" fill="#FFF8EC" {...ol} />
    <path d="M-20 1360 Q540 1300 1100 1360 L1100 1920 L-20 1920 Z" fill="#5E8FD0" {...ol} />
    {[...Array(6)].map((_, i) => <circle key={i} cx={100 + i * 180} cy={1480 + (i % 2) * 60} r="14" fill="#FFF3D6" opacity=".7" />)}
    <g transform="translate(120 1290)"><rect x="-70" y="-10" width="140" height="80" fill="#8B5A3A" {...ol} /><circle cx="0" cy="-50" r="44" fill="#E5484D" {...ol} /><circle cx="0" cy="-50" r="32" fill="#fff" {...ol} strokeWidth={2} />
      <path d={`M0 -50 L0 -74 M0 -50 L${Math.cos(t * 3) * 18} ${-50 + Math.sin(t * 3) * 18}`} stroke={INK} strokeWidth="4" /></g>
  </Full>
);

// ---------------- festivals ----------------
const burst = (cx: number, cy: number, t: number, period: number, ph: number, c: string, key: React.Key) => {
  const p = ((t + ph) % period) / period, r = 40 + p * 200;
  return (
    <g key={key} opacity={1 - p}>
      {[...Array(12)].map((_, i) => { const a = (i * Math.PI) / 6; return <g key={i}><path d={`M${cx + Math.cos(a) * r * 0.5} ${cy + Math.sin(a) * r * 0.5} L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`} stroke={c} strokeWidth="6" strokeLinecap="round" /><circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r="7" fill="#fff" /></g>; })}
    </g>
  );
};
const lantern = (x: number, y: number, t: number, c: string, i: number) => (
  <g key={i} transform={`rotate(${Math.sin(t * 1.3 + i) * 5} ${x} 0)`}>
    <path d={`M${x} 0 L${x} ${y}`} stroke={INK} strokeWidth="3" />
    <path d={`M${x} ${y} L${x + 50} ${y + 60} L${x} ${y + 140} L${x - 50} ${y + 60} Z`} fill={c} {...ol} />
    <path d={`M${x - 50} ${y + 60} L${x + 50} ${y + 60}`} stroke={C.gold} strokeWidth="5" />
    {[-20, 0, 20].map((k) => <path key={k} d={`M${x + k} ${y + 140} L${x + k} ${y + 200}`} stroke={c} strokeWidth="5" />)}
  </g>
);
const diwali: React.FC<BgP> = ({ t }) => (
  <>
    <Full>
      <Sky id="diS" stops={["#0E0A30", "#2A1458", "#5A2060"]} />
      {stars(30, t, 900)}
      {burst(240, 520, t, 2.2, 0, "#FFD23F", 1)}{burst(840, 440, t, 2.6, 1.1, "#FF5FA2", 2)}{burst(600, 720, t, 2.4, 0.6, "#5FD3E8", 3)}
      {lantern(120, 300, t, "#F28C28", 0)}{lantern(960, 340, t, "#D62839", 1)}
      <path d="M-20 1380 L1100 1380 L1100 1440 L-20 1440 Z" fill="#B5542C" {...ol} />
      {[...Array(9)].map((_, i) => <g key={i}><path d={`M${80 + i * 115 - 26} 1380 Q${80 + i * 115} 1404 ${80 + i * 115 + 26} 1380 Z`} fill="#B5542C" {...ol} strokeWidth={2} />{Flame(80 + i * 115, 1378, 0.9, t, i)}</g>)}
    </Full>
    <RangoliFloor t={t} y={1440} />
  </>
);
const holi: React.FC<BgP> = ({ t }) => {
  const cols = ["#FF3E8A", "#2EC27E", "#FFD23F", "#3B82F6", "#A855F7", "#FF8A00"];
  return (
    <Full>
      <Sky id="hoS" stops={["#FFF0F6", "#FFE0B8", "#FFC8A0"]} />
      <defs>{cols.map((c, i) => <radialGradient key={i} id={`hoC${i}`}><stop offset="0" stopColor={c} stopOpacity=".75" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}</defs>
      {cols.map((_, i) => <circle key={i} cx={(i * 260 + 120 + Math.sin(t * 0.6 + i) * 60) % 1080} cy={420 + (i % 3) * 300 + Math.cos(t * 0.5 + i) * 40} r={230 + Math.sin(t + i) * 30} fill={`url(#hoC${i})`} />)}
      {[...Array(30)].map((_, i) => { const p = ((t * 0.5 + i / 30) % 1); return <circle key={i} cx={540 + Math.cos(i * 2.4) * p * 600} cy={900 + Math.sin(i * 2.4) * p * 500} r={6 + (i % 4) * 3} fill={cols[i % 6]} opacity={1 - p} />; })}
      <path d="M-20 1380 Q540 1340 1100 1380 L1100 1920 L-20 1920 Z" fill="#E8B04B" {...ol} />
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${130 + i * 205} 1460)`}><path d="M-80 0 Q0 60 80 0 Z" fill="#B5542C" {...ol} /><path d="M-70 0 Q0 -70 70 0 Z" fill={cols[i]} {...ol} /></g>)}
    </Full>
  );
};
const kite = (x: number, y: number, s: number, t: number, c1: string, c2: string, i: number) => (
  <g key={i} transform={`translate(${x + Math.sin(t * 0.9 + i) * 30} ${y + Math.cos(t * 1.1 + i) * 20}) rotate(${Math.sin(t * 1.3 + i) * 10}) scale(${s})`}>
    <path d="M0 -70 L56 0 L0 70 L-56 0 Z" fill={c1} {...ol} /><path d="M0 -70 L56 0 L0 70 Z" fill={c2} />
    <path d="M0 -70 L0 70 M-56 0 Q0 -20 56 0" stroke={INK} strokeWidth="3" fill="none" />
    <path d={`M0 70 q${Math.sin(t * 3 + i) * 20} 30 0 60 q${-Math.sin(t * 3 + i) * 20} 30 0 60`} stroke={c2} strokeWidth="6" fill="none" />
  </g>
);
const sankranti_kites: React.FC<BgP> = ({ t }) => {
  const K = [[180, 420, 1.1], [420, 560, 0.8], [700, 380, 1.2], [900, 620, 0.9], [300, 820, 0.7], [800, 900, 0.75], [560, 760, 0.6]];
  const cols = [["#D62839", "#FFD23F"], ["#2E8B57", "#F28C28"], ["#7B2CBF", "#FF8FB1"], ["#1F4FBF", "#FFD23F"]];
  return (
    <Full>
      <Sky id="skS" stops={["#4FB3F0", "#A8DDF8", "#E6F6FF"]} />
      <circle cx="900" cy="280" r="90" fill="#FFD23F" {...ol} />
      {[0, 1].map((i) => cloud(((t * 20 + i * 700) % 1500) - 200, 500 + i * 400, 1.1, "#fff", i))}
      {K.map(([x, y], i) => <path key={`l${i}`} d={`M${x} ${y + 70} Q${(x + 540) / 2} ${(y + 1500) / 2 + 100} ${i % 2 ? 1000 : 80} 1500`} stroke="#fff" strokeWidth="2" fill="none" opacity=".8" />)}
      {K.map(([x, y, s], i) => kite(x, y, s, t, cols[i % 4][0], cols[i % 4][1], i))}
      {[[-20, 1360, 300, "#F28C28"], [280, 1400, 280, "#FFD23F"], [560, 1350, 260, "#5FD3E8"], [820, 1390, 280, "#FF8FB1"]].map(([x, y, w, c], i) => (
        <g key={i}><rect x={x as number} y={y as number} width={w as number} height="600" fill={c as string} {...ol} /><rect x={x as number} y={(y as number) - 30} width={w as number} height="30" fill="#fff" {...ol} />{[0, 1].map((k) => <rect key={k} x={(x as number) + 50 + k * 120} y={(y as number) + 80} width="60" height="80" fill="#5A2A14" {...ol} />)}</g>
      ))}
    </Full>
  );
};
const navratri: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="naS" stops={["#1A0A30", "#4A1460", "#8A2A6A"]} />
    {[0, 1].map((r) => (
      <g key={r}>
        <path d={`M0 ${300 + r * 120} Q270 ${380 + r * 120} 540 ${300 + r * 120} Q810 ${380 + r * 120} 1080 ${300 + r * 120}`} stroke="#222" strokeWidth="3" fill="none" />
        {[...Array(14)].map((_, i) => { const x = 40 + i * 77, y = 300 + r * 120 + Math.abs(Math.sin((x / 540) * Math.PI)) * 60; return <circle key={i} cx={x} cy={y + 10} r="10" fill={["#FFD23F", "#FF5FA2", "#5FD3E8", "#2EC27E"][(i + r) % 4]} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i + r))} />; })}
      </g>
    ))}
    <path d="M-20 1300 L1100 1300 L1100 1920 L-20 1920 Z" fill="#5A2040" {...ol} />
    <ellipse cx="540" cy="1420" rx="460" ry="110" fill="#7A2A50" {...ol} />
  </Full>
);
// garba circle: dancers orbit the glowing garbo pot in front of everyone
const navratriFg: React.FC<BgP> = ({ t }) => {
  const cols = [["#D62860", "#FFB703"], ["#7B2CBF", "#F28C28"], ["#1F7A8C", "#FF8FB1"], ["#2E8B57", "#FFD23F"], ["#E85D04", "#5FD3E8"], ["#B5179E", "#FFD23F"]];
  const ds = cols.map((c, i) => { const a = t * 0.6 + (i * Math.PI * 2) / 6; return { c, x: 540 + Math.cos(a) * 420, y: 1420 + Math.sin(a) * 90, z: Math.sin(a), i }; }).sort((a, b) => a.z - b.z);
  const dancer = ({ c, x, y, z, i }: typeof ds[0]) => {
    const s = 0.85 + z * 0.15, k = Math.sin(t * 6 + i) * 14;
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-70 0 Q-40 -120 0 -130 Q40 -120 70 0 Q0 16 -70 0 Z" fill={c[0]} {...ol} />
        <path d="M-66 -12 Q0 4 66 -12" stroke={C.gold} strokeWidth="8" fill="none" />
        <path d="M-24 -130 Q0 -190 24 -130 Z" fill={c[1]} {...ol} />
        <path d={`M-20 -170 L-60 ${-230 - k} M20 -170 L60 ${-230 + k}`} stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <path d={`M-20 -170 L-60 ${-230 - k} M20 -170 L60 ${-230 + k}`} stroke={C.skin} strokeWidth="9" strokeLinecap="round" />
        <path d={`M-60 ${-230 - k} l-20 -30 M60 ${-230 + k} l20 -30`} stroke="#D62839" strokeWidth="7" strokeLinecap="round" />
        <circle cy="-210" r="28" fill={C.skin} {...ol} /><path d="M-28 -214 Q0 -250 28 -214 Q20 -236 0 -238 Q-20 -236 -28 -214 Z" fill="#1C120C" /><circle cy="-246" r="14" fill="#1C120C" />
      </g>
    );
  };
  const pot = (
    <g key="pot" transform="translate(540 1400)">
      <rect x="-40" y="-20" width="80" height="40" fill="#8B5A3A" {...ol} />
      <path d="M-80 -110 Q-90 -20 0 -16 Q90 -20 80 -110 Q60 -150 0 -150 Q-60 -150 -80 -110 Z" fill="#B5542C" {...ol} />
      {[...Array(10)].map((_, i) => <circle key={i} cx={-54 + (i % 5) * 27} cy={-104 + Math.floor(i / 5) * 40} r="7" fill="#FFE27A" opacity={0.6 + 0.4 * Math.sin(t * 9 + i)} />)}
      {Flame(0, -150, 1.4, t)}
    </g>
  );
  return <Full z={22}>{ds.filter((d) => d.z < 0).map(dancer)}{pot}{ds.filter((d) => d.z >= 0).map(dancer)}</Full>;
};
const janmashtami: React.FC<BgP> = ({ t }) => {
  const sw = Math.sin(t * 1.4) * 6;
  return (
    <Full>
      <Sky id="jaS" stops={["#0B1440", "#1F2A6A", "#3A2A70"]} />
      {stars(30, t, 900)}
      <circle cx="880" cy="360" r="70" fill="#FFF3CF" />
      <rect x="-20" y="310" width="160" height="1150" fill="#C2477A" {...ol} /><rect x="940" y="310" width="160" height="1150" fill="#F28C28" {...ol} />
      <path d="M140 350 Q540 450 940 350" stroke="#8B5A3A" strokeWidth="8" fill="none" />
      <g transform={`translate(0 -250) rotate(${sw} 540 650)`}>
        <path d="M540 650 L540 760" stroke="#8B5A3A" strokeWidth="6" />
        <path d="M460 790 Q440 900 540 920 Q640 900 620 790 Z" fill="#B5542C" {...ol} />
        <ellipse cx="540" cy="790" rx="84" ry="22" fill="#FFF8EC" {...ol} />
        <path d="M470 820 Q540 850 610 820" stroke={C.gold} strokeWidth="8" fill="none" />
        {[...Array(9)].map((_, i) => <circle key={i} cx={460 + i * 20} cy={760 - Math.sin((i / 8) * Math.PI) * 40} r="9" fill={i % 2 ? "#FF8A00" : "#FFB703"} stroke="#C2570C" strokeWidth="2" />)}
      </g>
      <path d="M-20 1380 L1100 1380 L1100 1920 L-20 1920 Z" fill="#5A2A50" {...ol} />
      {/* cradle */}
      <g transform="translate(820 1390)">
        <path d="M-150 0 L-120 -320 M150 0 L120 -320 M-130 -320 L130 -320" stroke={C.goldDeep} strokeWidth="14" />
        <g transform={`rotate(${Math.sin(t * 1.6) * 5} 0 -320)`}>
          <path d="M-70 -320 L-90 -140 M70 -320 L90 -140" stroke={C.gold} strokeWidth="5" />
          <path d="M-110 -140 Q0 -60 110 -140 L100 -170 L-100 -170 Z" fill={C.gold} {...ol} />
          <path d="M-60 -170 Q0 -220 60 -170 Z" fill="#FF8FB1" {...ol} />
          <path d="M20 -210 Q60 -260 40 -290 Q10 -250 20 -210 Z" fill={C.green} {...ol} strokeWidth={2} /><circle cx="38" cy="-255" r="6" fill="#1F4FBF" />
        </g>
      </g>
    </Full>
  );
};
const ganesh_utsav: React.FC<BgP> = ({ t }) => (
  <Full>
    <Sky id="guS" stops={["#7A1426", "#C2410C", "#7A1426"]} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${i * 120 + 60} 300 L${i * 120 - 40} 1400 L${i * 120 + 160} 1400 Z`} fill={i % 2 ? "#FFB703" : "#D62839"} opacity=".22" />)}
    <path d="M-20 300 L1100 300 L1100 460 L-20 460 Z" fill="#D62839" {...ol} />
    {[...Array(12)].map((_, i) => <path key={i} d={`M${i * 90} 460 Q${i * 90 + 45} 530 ${i * 90 + 90} 460 Z`} fill={i % 2 ? "#FFB703" : "#2E8B57"} {...ol} strokeWidth={2} />)}
    {[...Array(12)].map((_, i) => <circle key={i} cx={i * 90 + 45} cy="380" r="10" fill="#FFF3D6" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
    <path d="M0 300 Q120 900 40 1400 L-20 1400 L-20 300 Z M1080 300 Q960 900 1040 1400 L1100 1400 L1100 300 Z" fill="#FFB703" {...ol} />
    {glowDisc("guG", 540, 860, 420, "#FFE7A8", 0.6)}
    <path d="M200 1300 L880 1300 L940 1420 L140 1420 Z" fill={C.gold} {...ol} />
    <path d="M-20 1420 L1100 1420 L1100 1920 L-20 1920 Z" fill="#6B2A14" {...ol} />
  </Full>
);

// ---------------- devotional ----------------
const question: React.FC<BgP> = ({ t, local, fonts }) => {
  const s = Math.min(1, local * 2.5);
  return (
    <>
      <Full>
        <defs><radialGradient id="quS" cx=".5" cy=".45"><stop offset="0" stopColor="#5A2A8A" /><stop offset=".6" stopColor="#1E0C3A" /><stop offset="1" stopColor="#08040F" /></radialGradient></defs>
        <rect width="1080" height="1920" fill="url(#quS)" />
        <path d="M380 0 L700 0 L900 1500 L180 1500 Z" fill="#FFF3D6" opacity=".07" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((t * 30 * (i % 2 ? 1 : -1) + i * 300) % 1600) - 200} cy={1250 + i * 60} rx="500" ry="70" fill="#C8B0F0" opacity=".12" />)}
        {[...Array(8)].map((_, i) => { const p = (t * 0.15 + i / 8) % 1; return <text key={i} x={(i * 151) % 1000 + 40} y={1500 - p * 1200} fontSize={40 + (i % 3) * 20} fill={C.gold} opacity={0.4 * (1 - p)} fontFamily={fonts.poppins} fontWeight={800}>?</text>; })}
      </Full>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", zIndex: 30, transform: `scale(${s * (1 + Math.sin(t * 2.5) * 0.04)})` }}>
        <span style={{ fontFamily: fonts.poppins, fontWeight: 800, fontSize: 460, color: C.yellow, lineHeight: 1, textShadow: `0 0 60px ${C.saffron}, 0 16px 0 ${C.maroonDeep}`, WebkitTextStroke: `6px ${INK}` }}>?</span>
      </div>
    </>
  );
};
const date_card: React.FC<BgP> = ({ t, e, dev, header, fonts }) => {
  const txt = (dev || header || "").trim();
  const fs = txt.length > 24 ? 64 : txt.length > 12 ? 92 : 140;
  return (
    <>
      <Sunburst t={t} a={C.maroonDeep} b={C.goldDeep} rays={32} />
      <div style={{ position: "absolute", left: 190, top: 430, width: 700, height: 760, transform: `scale(${e}) rotate(${-3 + Math.sin(t * 1.2) * 1.5}deg)`, zIndex: 20 }}>
        <div style={{ position: "absolute", inset: 0, background: C.cream, border: `6px solid ${INK}`, borderRadius: 28, boxShadow: "0 24px 0 rgba(0,0,0,.3)", overflow: "hidden" }}>
          <div style={{ height: 190, background: `linear-gradient(180deg, #D62839, ${C.maroon})`, borderBottom: `6px solid ${INK}`, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 18 }}>
            <span style={{ fontFamily: fonts.tiro, fontSize: 76, color: C.cream }}>तिथि</span>
          </div>
          <div style={{ position: "absolute", top: 196, bottom: 0, left: 30, right: 30, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <span style={{ fontFamily: fonts.tiro, fontSize: fs, color: C.maroon, lineHeight: 1.2 }}>{txt}</span>
          </div>
        </div>
        {[160, 330, 500].map((x) => <div key={x} style={{ position: "absolute", left: x, top: -36, width: 40, height: 86, borderRadius: 20, background: "#C8C8D8", border: `5px solid ${INK}` }} />)}
      </div>
      <div style={{ position: "absolute", left: 700, top: 1060, width: 300, height: 300, zIndex: 21, transform: `scale(${e})` }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          <circle cx="100" cy="100" r="90" fill={C.gold} {...ol} strokeWidth={5} /><circle cx="100" cy="100" r="72" fill={C.cream} {...ol} />
          {[...Array(12)].map((_, i) => <rect key={i} x="97" y="34" width="6" height="12" fill={INK} transform={`rotate(${i * 30} 100 100)`} />)}
          <path d={`M100 100 L100 58`} stroke={INK} strokeWidth="7" strokeLinecap="round" transform={`rotate(${t * 3} 100 100)`} />
          <path d={`M100 100 L100 44`} stroke="#D62839" strokeWidth="4" strokeLinecap="round" transform={`rotate(${t * 36} 100 100)`} />
          <circle cx="100" cy="100" r="7" fill={INK} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1160, width: 400, height: 200, zIndex: 19 }}><Lotus t={t} /></div>
    </>
  );
};

// D = episode/line deity; D:x = x unless the line set its own deity
export const SCENES2: Record<string, SceneDef> = {
  kailash: { bg: kailash, cast: ["D:shiva"], action: "meditate" },
  ocean: { bg: ocean, cast: ["D:hanuman"], action: "fly" },
  lanka: { bg: lanka, cast: ["D:hanuman"], ground: 1420, scale: 0.75 },
  vrindavan: { bg: vrindavan, cast: ["D:krishna", "cow"], action: "dance", props: ["flute"] },
  ashram: { bg: ashram, cast: ["sage", "D"], action: "meditate", props: ["fire"] },
  ganga_ghat: { bg: ganga_ghat, cast: ["D"], ground: 1300, scale: 0.8 },
  palace: { bg: palace, cast: ["D"], ground: 1380 },
  village: { bg: village, cast: ["D", "cow"], ground: 1400, scale: 0.85 },
  temple: { bg: temple, cast: ["D"], ground: 1310, scale: 0.78 },
  cosmos: { bg: cosmos, fg: cosmosFg, cast: ["D"], ground: 1300, scale: 1.05 },
  mountain_cave: { bg: mountain_cave, cast: ["sage"], action: "meditate", ground: 1420 },
  modern_desk: { bg: modern_desk, fg: deskFg, cast: ["modern_man"], action: "cry", ground: 1250 },
  modern_phone: { bg: modern_phone, fg: sofaFg, cast: ["modern_woman"], props: ["phone"], ground: 1330 },
  modern_family: { bg: modern_family, fg: sofaFg, cast: ["modern_man", "modern_woman", "child"], ground: 1330 },
  modern_morning: { bg: modern_morning, fg: bedFg, cast: ["modern_woman"], action: "lift", ground: 1330 },
  diwali: { bg: diwali, cast: ["D"], action: "bless", props: ["lamp"], ground: 1400, scale: 0.9 },
  holi: { bg: holi, cast: ["D", "gopis"], action: "dance", ground: 1420 },
  sankranti_kites: { bg: sankranti_kites, cast: ["child", "D"], action: "lift", ground: 1400, scale: 0.8 },
  navratri: { bg: navratri, fg: navratriFg, cast: ["D"], action: "bless", ground: 1220, scale: 0.75 },
  janmashtami: { bg: janmashtami, cast: ["D:krishna"], action: "dance", props: ["butter_pot"], ground: 1400, scale: 0.85 },
  ganesh_utsav: { bg: ganesh_utsav, cast: ["D:ganesha"], props: ["modak"], ground: 1310, scale: 0.85 },
  question: { bg: question, cast: ["D"], ground: 1430, silhouette: true },
  date_card: { bg: date_card, cast: [] },
  // v1 places, used when a legacy scene line carries cast/props/action
  battlefield: { bg: battlefieldBg, cast: ["arjun", "D"], props: ["chariot"], action: "cry" },
  night: { bg: nightBg, cast: ["devotee_man"], action: "sleep" },
  krishna: { bg: krishnaBg, cast: ["D"], action: "bless" },
  shloka: { bg: shlokaBg, cast: ["D"], ground: 1420 },
  ritual: { bg: nightBg, cast: ["devotee_woman"], action: "pray", props: ["lamp"] },
};
