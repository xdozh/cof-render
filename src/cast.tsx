// Composition v3: parametric folk rig, creatures, story props, and the cast layout layer.
import React from "react";
import { C, Arjun, Chariot } from "./art";
import { KrishnaV2 } from "./krishna";
import { Shiva, Hanuman, Ganesha } from "./deities";
import { Person, Sage, INK, ol, Mood, Pose } from "./people";

const blink = (t: number, o = 0) => (((t + o) % 4.3) > 4.16 ? 0.1 : 1);
const Limb: React.FC<{ pts: number[][]; w: number; fill: string }> = ({ pts, w, fill }) => {
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

// ---------- parametric folk human (viewBox 0 0 400 820, like the deity rigs) ----------
export type Look = {
  skin: string; g: "m" | "f"; bottom: string; top?: string; sash?: string; border?: string;
  head?: "crown" | "bun" | "jata" | "turban" | "veil" | "tuft" | "horns" | "hair"; beard?: string; veil?: string; demon?: boolean;
};

const armsFor = (action: string, t: number): number[][] => {
  const sw = Math.sin(t * (action === "run" ? 9 : 5)) * (action === "run" ? 40 : 22);
  switch (action) {
    case "pray": return [[132, 420], [194, 352], [268, 420], [206, 352]];
    case "sit": case "meditate": case "sleep": return [[110, 410], [104, 512], [290, 410], [296, 512]];
    case "bless": return [[118, 420], [124, 540], [304, 380], [296, 252 + Math.sin(t * 1.5) * 4]];
    case "give": return [[168, 420], [330, 430], [300, 400], [380, 402]];
    case "lift": case "fly": return [[118, 420], [124, 540], [306, 196], [300, 70]];
    case "fight": return [[112, 380], [70, 310], [326, 236 + sw * 0.3], [384, 176]];
    case "dance": { const k = Math.sin(t * 3) * 20; return [[78, 270 + k], [64, 170 + k], [322, 360 - k], [348, 436 - k]]; }
    case "cry": return [[132, 420], [176, 206], [268, 420], [224, 206]];
    case "embrace": return [[90, 340], [40, 400], [310, 340], [360, 400]];
    case "walk": case "run": return [[118 - sw * 0.5, 420], [124 - sw, 536], [282 + sw * 0.5, 420], [276 + sw, 536]];
    default: return [[118, 420], [124, 540], [282, 420], [276, 540]];
  }
};

export const Folk: React.FC<{ t: number; look: Look; action?: string; o?: number }> = ({ t, look: L, action = "stand", o = 0 }) => {
  const seated = action === "sit" || action === "meditate";
  const dy = seated ? 200 : 0;
  const breath = Math.sin(t * 1.8 + o) * 3;
  const A = armsFor(action, t + o);
  const cry = action === "cry", calm = action === "meditate" || action === "sleep" || action === "pray";
  const shade = "rgba(80,25,10,.25)";
  const hair = L.head === "jata" ? "#4A3424" : "#1C120C";
  const eye = blink(t, o);
  return (
    <svg viewBox="0 0 400 820" width="100%" height="100%" style={{ overflow: "visible" }}>
      {/* lower body */}
      {seated ? (
        <>
          <path d="M50 770 Q80 640 200 650 Q320 640 350 770 Q270 800 200 792 Q130 800 50 770 Z" fill={L.bottom} {...ol} />
          <path d="M200 650 Q320 640 350 770 Q320 784 290 788 Q300 700 200 650 Z" fill={shade} />
          {[110, 290].map((x) => <ellipse key={x} cx={x} cy="772" rx="32" ry="13" fill={L.skin} {...ol} />)}
        </>
      ) : L.g === "f" ? (
        <>
          <path d="M136 440 Q92 620 66 772 Q200 800 334 772 Q308 620 264 440 Z" fill={L.bottom} {...ol} />
          <path d="M70 748 Q200 776 330 748 L334 772 Q200 800 66 772 Z" fill={L.border ?? C.gold} {...ol} strokeWidth={2.4} />
          <path d="M170 470 Q150 620 130 760 M230 470 Q250 620 270 760 M200 470 L200 780" stroke={shade} strokeWidth="4" fill="none" />
          {[170, 230].map((x) => <ellipse key={x} cx={x} cy="792" rx="24" ry="9" fill={L.skin} {...ol} />)}
        </>
      ) : (
        <>
          <path d="M128 440 Q112 610 132 760 L196 760 L200 560 L204 760 L268 760 Q288 610 272 440 Z" fill={L.bottom} {...ol} />
          <path d="M200 470 L200 560 M178 480 Q170 620 160 750 M222 480 Q230 620 240 750" stroke={shade} strokeWidth="3" fill="none" />
          {[163, 237].map((x) => <path key={x} d={`M${x - 30} 772 Q${x} 752 ${x + 30} 772 Q${x} 784 ${x - 30} 772 Z`} fill={L.skin} {...ol} />)}
        </>
      )}
      <g transform={`translate(0 ${dy - breath})`}>
        {L.g === "f" && <path d="M128 190 Q118 92 200 88 Q282 92 272 190 Q292 320 262 380 L138 380 Q108 320 128 190 Z" fill={hair} {...ol} />}
        {L.head === "veil" && <path d="M110 300 Q100 70 200 64 Q300 70 290 300 Q250 250 200 250 Q150 250 110 300 Z" fill={L.veil ?? C.maroon} {...ol} />}
        {/* torso */}
        <path d="M136 262 Q200 238 264 262 Q280 350 270 448 Q200 466 130 448 Q120 350 136 262 Z" fill={L.top ?? L.skin} {...ol} />
        <path d="M232 262 L264 262 Q280 350 270 448 Q250 455 236 456 Q252 360 232 262 Z" fill={shade} />
        {L.sash && <path d="M142 268 Q200 330 262 440 L246 452 Q190 352 134 290 Z" fill={L.sash} {...ol} strokeWidth={2.4} />}
        {!L.demon && <path d="M160 268 Q200 320 240 268" stroke={C.gold} strokeWidth="7" fill="none" strokeLinecap="round" />}
        <path d="M130 432 Q200 452 270 432 L272 452 Q200 472 128 452 Z" fill={L.border ?? C.gold} {...ol} strokeWidth={2.2} />
        {/* head */}
        <rect x="183" y="222" width="34" height="48" fill={L.skin} {...ol} />
        {[144, 256].map((x) => <ellipse key={x} cx={x} cy="182" rx="12" ry="17" fill={L.skin} {...ol} />)}
        {L.head === "horns" && <path d="M150 120 Q120 70 136 40 Q150 84 172 106 Z M250 120 Q280 70 264 40 Q250 84 228 106 Z" fill="#F3E6C8" {...ol} />}
        <ellipse cx="200" cy="175" rx="56" ry="64" fill={L.skin} {...ol} />
        <path d="M224 116 Q258 140 256 180 Q252 222 214 238 Q244 196 224 116 Z" fill={shade} />
        {L.g === "f" && [144, 256].map((x) => <circle key={x} cx={x} cy="206" r="7" fill={C.gold} {...ol} strokeWidth={2} />)}
        {L.beard && <path d="M150 170 Q148 262 200 280 Q252 262 250 170 Q238 214 200 214 Q162 214 150 170 Z" fill={L.beard} {...ol} />}
        {/* hair / headwear */}
        {L.head !== "veil" && <path d="M144 168 Q140 106 200 104 Q260 106 256 168 Q246 130 200 126 Q154 130 144 168 Z" fill={hair} {...ol} />}
        {L.head === "crown" && (
          <g>
            <path d="M146 130 L150 68 L172 96 L186 44 L200 80 L214 44 L228 96 L250 68 L254 130 Z" fill={C.gold} {...ol} />
            <rect x="144" y="118" width="112" height="16" rx="5" fill={C.goldDeep} {...ol} strokeWidth={2.2} />
            {[172, 200, 228].map((x, i) => <circle key={x} cx={x} cy={102} r="7" fill={i === 1 ? "#D62839" : C.green} {...ol} strokeWidth={1.6} />)}
          </g>
        )}
        {L.head === "bun" && <g><circle cx="200" cy="100" r="30" fill={hair} {...ol} />{[176, 200, 224].map((x) => <circle key={x} cx={x} cy="84" r="7" fill="#FFF3D6" {...ol} strokeWidth={1.4} />)}</g>}
        {L.head === "jata" && <g><ellipse cx="200" cy="86" rx="34" ry="40" fill={hair} {...ol} /><path d="M168 98 Q200 108 232 98" stroke={C.gold} strokeWidth="5" fill="none" /></g>}
        {L.head === "tuft" && <path d="M196 106 Q190 80 206 74 Q200 90 210 104 Z" fill={hair} {...ol} />}
        {L.head === "turban" && (
          <g>
            <path d="M136 156 Q136 86 200 80 Q264 86 264 156 Q232 132 200 136 Q168 132 136 156 Z" fill={L.sash ?? C.saffron} {...ol} />
            <path d="M146 130 Q200 100 254 130 M150 110 Q200 140 250 104" stroke={shade} strokeWidth="4" fill="none" />
            <path d="M226 92 Q250 50 236 30 Q262 52 238 96 Z" fill="#FFF3D6" {...ol} strokeWidth={2} />
          </g>
        )}
        {L.head === "veil" && <path d="M138 176 Q132 94 200 90 Q268 94 262 176 Q246 118 200 114 Q154 118 138 176 Z" fill={L.veil ?? C.maroon} {...ol} />}
        {/* face */}
        {L.demon ? (
          <>
            <path d="M162 152 L192 166 M238 152 L208 166" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            {[178, 222].map((x) => <ellipse key={x} cx={x} cy="180" rx="10" ry="8" fill="#FFD23F" {...ol} strokeWidth={2.4} />)}
            <path d="M172 214 Q200 234 228 214 Q200 224 172 214 Z" fill="#5A0F18" {...ol} strokeWidth={2.4} />
            <path d="M180 216 L186 232 L192 218 M208 218 L214 232 L220 216" fill="#fff" {...ol} strokeWidth={1.8} />
          </>
        ) : (
          <>
            <path d={cry ? "M164 158 Q178 150 190 152 M210 152 Q222 150 236 158" : "M162 156 Q178 146 192 152 M208 152 Q222 146 238 156"} stroke={hair} strokeWidth="4.5" fill="none" strokeLinecap="round" />
            {cry || calm ? (
              <path d={cry ? "M166 182 Q178 190 190 182 M210 182 Q222 190 234 182" : "M166 178 Q178 188 190 178 M210 178 Q222 188 234 178"} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
            ) : (
              <g transform={`translate(0 178) scale(1 ${eye}) translate(0 -178)`}>
                {[178, 222].map((x) => <g key={x}><path d={`M${x - 15} 178 Q${x} 164 ${x + 15} 178 Q${x} 190 ${x - 15} 178 Z`} fill="#fff" {...ol} strokeWidth={2.4} /><circle cx={x + 1} cy="178" r="5.5" fill={INK} /></g>)}
              </g>
            )}
            <path d="M198 186 Q194 200 203 202" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            {!L.beard && <path d={cry ? "M186 222 Q200 212 214 222" : "M184 214 Q200 228 216 214"} stroke="#8E2433" strokeWidth="4" fill="none" strokeLinecap="round" />}
            {L.beard && <path d={cry ? "M188 224 Q200 216 212 224" : "M188 222 Q200 230 212 222"} stroke="#8E2433" strokeWidth="3.4" fill="none" strokeLinecap="round" />}
            {L.g === "f" ? <circle cx="200" cy="146" r="5" fill="#D62839" /> : <path d="M194 128 L200 150 L206 128" stroke="#D62839" strokeWidth="4" fill="none" strokeLinecap="round" />}
            {cry && [170, 230].map((x, i) => <path key={x} d={`M${x} ${196 + ((t * 60 + i * 20) % 50)} q7 12 0 18 q-7 -6 0 -18 Z`} fill="#9BD3FF" {...ol} strokeWidth={1.6} />)}
          </>
        )}
        {/* arms */}
        <Limb pts={[[140, 290], A[0], A[1]]} w={30} fill={L.g === "f" && L.top ? L.skin : L.top ?? L.skin} />
        <Limb pts={[[260, 290], A[2], A[3]]} w={30} fill={L.g === "f" && L.top ? L.skin : L.top ?? L.skin} />
        {[A[1], A[3]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="17" fill={L.skin} {...ol} /><rect x={x - 14} y={y - 30} width="28" height="8" rx="4" fill={C.gold} {...ol} strokeWidth={1.6} /></g>)}
      </g>
    </svg>
  );
};

// ---------- creatures ----------
export const Cow: React.FC<{ t: number; o?: number }> = ({ t, o = 0 }) => {
  const tail = Math.sin(t * 2.4 + o) * 14, head = Math.sin(t * 0.8 + o) * 4;
  return (
    <svg viewBox="0 0 400 300" width="100%" height="100%" style={{ overflow: "visible" }}>
      <path d={`M330 120 Q${370 + tail} 160 ${356 + tail} 230`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      {[110, 150, 270, 310].map((x, i) => <rect key={x} x={x} y="170" width="26" height="110" rx="10" fill={i % 2 ? "#EADCC4" : "#FFF8EC"} {...ol} />)}
      <path d="M80 110 Q90 70 200 70 Q320 66 340 120 Q350 190 300 200 L110 200 Q70 180 80 110 Z" fill="#FFF8EC" {...ol} />
      <path d="M170 80 Q210 100 200 140 Q160 150 150 110 Z M260 150 Q290 140 300 170 Q270 190 250 176 Z" fill="#B5742C" />
      <path d="M90 180 Q200 214 330 180" stroke="rgba(0,0,0,.12)" strokeWidth="14" fill="none" />
      <g transform={`rotate(${head} 90 110)`}>
        <path d="M38 64 Q24 40 34 26 Q44 48 60 58 Z M112 64 Q126 40 116 26 Q106 48 90 58 Z" fill="#F3E6C8" {...ol} />
        <path d="M44 60 Q75 48 106 60 Q116 120 96 150 Q75 164 54 150 Q34 120 44 60 Z" fill="#FFF8EC" {...ol} />
        <ellipse cx="75" cy="146" rx="26" ry="16" fill="#F2B5A0" {...ol} />
        {[62, 88].map((x) => <circle key={x} cx={x} cy="96" r="5" fill={INK} />)}
        <path d="M26 74 Q40 70 46 82 M124 74 Q110 70 104 82" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      </g>
      <path d="M78 168 Q96 184 114 168" stroke="#D62839" strokeWidth="6" fill="none" /><circle cx="96" cy="186" r="9" fill={C.gold} {...ol} strokeWidth={2} />
    </svg>
  );
};

export const Serpent: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 400 600" width="100%" height="100%" style={{ overflow: "visible" }}>
    <ellipse cx="200" cy="560" rx="190" ry="40" fill="#24506A" {...ol} />
    <path d="M40 550 Q200 470 360 550" stroke="#1F6B4A" strokeWidth="46" fill="none" strokeLinecap="round" />
    <path d={`M200 520 Q${120 + Math.sin(t * 2) * 10} 420 200 330 Q280 250 200 190`} stroke={INK} strokeWidth="64" fill="none" strokeLinecap="round" />
    <path d={`M200 520 Q${120 + Math.sin(t * 2) * 10} 420 200 330 Q280 250 200 190`} stroke="#2E8B57" strokeWidth="56" fill="none" strokeLinecap="round" />
    <g transform={`rotate(${Math.sin(t * 1.6) * 4} 200 200)`}>
      {[-2, -1, 0, 1, 2].map((k) => (
        <g key={k} transform={`rotate(${k * 26} 200 230)`}>
          <path d="M200 230 Q160 180 172 110 Q200 80 228 110 Q240 180 200 230 Z" fill={k === 0 ? "#3AA36A" : "#2E8B57"} {...ol} />
          <path d="M200 210 Q186 170 192 130 L208 130 Q214 170 200 210 Z" fill="#F2D27A" />
          <circle cx="190" cy="118" r="4" fill="#FFD23F" /><circle cx="210" cy="118" r="4" fill="#FFD23F" />
        </g>
      ))}
    </g>
  </svg>
);

// ---------- character table ----------
const LOOKS: Record<string, Look> = {
  ram: { skin: "#5E8FD0", g: "m", bottom: C.yellow, sash: C.saffron, head: "crown" },
  radha: { skin: "#F2C49B", g: "f", bottom: "#D62860", top: "#FF8FB1", head: "bun" },
  parvati: { skin: "#F0B489", g: "f", bottom: C.green, top: "#D62839", head: "crown" },
  sage: { skin: C.skin, g: "m", bottom: C.saffron, sash: "#C2570C", head: "jata", beard: "#F4F1EA" },
  king: { skin: C.skin, g: "m", bottom: C.gold, top: C.maroon, head: "crown", beard: "#1C120C" },
  queen: { skin: "#F2C49B", g: "f", bottom: C.maroon, top: C.gold, head: "veil", veil: "#D62860" },
  child: { skin: C.skin, g: "m", bottom: C.yellow, head: "tuft" },
  devotee_man: { skin: C.skinShade, g: "m", bottom: C.saffron, sash: C.cream, head: "hair" },
  devotee_woman: { skin: C.skin, g: "f", bottom: C.green, top: C.yellow, head: "veil", veil: C.green },
  demon: { skin: "#4E7A4A", g: "m", bottom: "#2A1A2A", head: "horns", demon: true, border: "#8E2433" },
};
const GOPI_COLORS = [["#D62860", "#FFB703"], ["#7B2CBF", "#F28C28"], ["#1F7A8C", "#FF8FB1"]];
const DEITIES = ["krishna", "shiva", "hanuman", "ganesha"];
export const KNOWN = new Set([...DEITIES, ...Object.keys(LOOKS), "arjun", "gopis", "crowd", "cow", "serpent", "modern_man", "modern_woman"]);

// relative height factor and aspect (w/h) per character, plus bottom overhang for waist-up people
const DIM = (n: string, action: string): { k: number; asp: number; sink?: number } => {
  if (n === "cow") return { k: 0.36, asp: 1.33 };
  if (n === "serpent") return { k: 0.8, asp: 0.67 };
  if (n === "gopis") return { k: 0.78, asp: 0.95 };
  if (n === "crowd") return { k: 0.55, asp: 1.7 };
  if (n === "child") return { k: 0.62, asp: 0.49 };
  if (n === "modern_man" || n === "modern_woman") return { k: 0.72, asp: 0.67, sink: 0.12 };
  if (n === "sage" && (action === "sit" || action === "meditate")) return { k: 0.5, asp: 0.87 };
  return { k: 1, asp: 0.49 };
};

const modernPose = (action: string, props: string[]): [Pose, Mood] => {
  if (props.includes("phone")) return ["phone", "anxious"];
  if (action === "cry" || action === "sit") return ["headInHands", "stressed"];
  if (action === "lift" || action === "fly") return ["stretch", "content"];
  if (action === "bless" || action === "give" || action === "dance") return ["wave", "happy"];
  if (action === "run" || action === "fight") return ["smile", "anxious"];
  return ["smile", "happy"];
};

const Character: React.FC<{ n: string; t: number; action: string; o: number; props: string[]; fear?: boolean }> = ({ n, t, action, o, props }) => {
  const kp = action === "dance" ? "flute" : action === "give" || action === "embrace" ? "wave" : "bless";
  if (n === "krishna") return <KrishnaV2 t={t + o} pose={props.includes("flute") ? "flute" : kp} />;
  if (n === "shiva") return <Shiva t={t + o} />;
  if (n === "hanuman") return <Hanuman t={t + o} />;
  if (n === "ganesha") return <Ganesha t={t + o} />;
  if (n === "arjun") return <Arjun t={t + o} fear={action === "cry" || action === "sit" ? 1 : 0} />;
  if (n === "cow") return <Cow t={t} o={o} />;
  if (n === "serpent") return <Serpent t={t} />;
  if (n === "sage" && (action === "sit" || action === "meditate")) return <Sage t={t + o} />;
  if (n === "modern_man" || n === "modern_woman") {
    const [pose, mood] = modernPose(action, props);
    return <Person t={t} o={o} g={n === "modern_man" ? "m" : "f"} pose={pose} mood={mood} shirt={n === "modern_man" ? "#3E6FA8" : "#C2477A"} />;
  }
  if (n === "gopis" || n === "crowd") {
    const many = n === "crowd" ? 5 : 3;
    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {[...Array(many)].map((_, i) => {
          const look: Look = n === "gopis"
            ? { skin: "#F0B489", g: "f", bottom: GOPI_COLORS[i][0], top: GOPI_COLORS[i][1], head: "bun" }
            : { ...(i % 2 ? LOOKS.devotee_woman : LOOKS.devotee_man), veil: ["#2E8B57", "#7B2CBF", "#1F7A8C"][i % 3] };
          const w = 100 / (many * 0.62), x = (i * (100 - w)) / (many - 1);
          const back = i % 2 === 1;
          return (
            <div key={i} style={{ position: "absolute", left: `${x}%`, width: `${w}%`, bottom: back ? "8%" : 0, height: back ? "88%" : "100%", zIndex: back ? 0 : 1 }}>
              <Folk t={t} o={i * 1.3} look={look} action={action === "dance" ? "dance" : action === "pray" ? "pray" : "stand"} />
            </div>
          );
        })}
      </div>
    );
  }
  const look = LOOKS[n];
  return look ? <Folk t={t} o={o} look={look} action={action} /> : null;
};

// whole-figure motion per action, as CSS transform
const actionXf = (action: string, t: number, o: number, isRig: boolean): string => {
  const s = (f: number) => Math.sin(t * f + o);
  switch (action) {
    case "walk": return `translateY(${-Math.abs(s(5)) * 14}px) rotate(${s(5) * 2}deg)`;
    case "run": return `translateY(${-Math.abs(s(9)) * 24}px) rotate(7deg)`;
    case "fly": return `translateY(${-200 + s(2) * 18}px) rotate(68deg) scale(.85)`;
    case "sleep": return `translateY(calc(29% - 15px)) rotate(-90deg) scale(.85)`;
    case "dance": return `translateY(${-Math.abs(s(3)) * 16}px) rotate(${s(3) * 6}deg)`;
    case "fight": return `translateX(${s(11) * 8}px) rotate(-4deg)`;
    case "sit": case "meditate": return isRig ? "" : `translateY(4%) scale(.9)`;
    case "lift": return `translateY(${s(1.5) * 4}px)`;
    default: return "";
  }
};

// ---------- props (viewBox 0 0 200 200 unless noted) ----------
const g = (children: React.ReactNode, vb = "0 0 200 200") => <svg viewBox={vb} width="100%" height="100%" style={{ overflow: "visible" }}>{children}</svg>;
const flame = (x: number, y: number, s: number, t: number, i = 0) => {
  const f = 1 + Math.sin(t * 13 + i) * 0.1;
  return (
    <g key={`f${i}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30 * f} cy="-14" fill="#FFD27A" opacity=".3" />
      <path d="M0 -40 Q14 -14 0 0 Q-14 -14 0 -40 Z" fill="#FFB627" transform={`scale(${1 / f} ${f})`} />
      <path d="M0 -24 Q6 -10 0 -2 Q-6 -10 0 -24 Z" fill="#FFF3C4" />
    </g>
  );
};
export const Flame = flame;

export const PROPS: Record<string, React.FC<{ t: number }>> = {
  rice_bundle: () => g(<>
    <path d="M40 180 Q20 110 70 90 L130 90 Q180 110 160 180 Q100 196 40 180 Z" fill="#E9D3A8" {...ol} />
    <path d="M70 90 Q60 60 80 40 Q100 70 120 40 Q140 60 130 90 Z" fill="#E9D3A8" {...ol} />
    <path d="M66 92 Q100 104 134 92" stroke={C.maroon} strokeWidth="8" fill="none" />
    {[[80, 140], [110, 150], [96, 124], [126, 130], [70, 160]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill="#fff" />)}
    <path d="M60 120 Q90 130 100 170" stroke="rgba(0,0,0,.15)" strokeWidth="6" fill="none" />
  </>),
  mango: () => g(<>
    <path d="M100 40 Q170 50 160 130 Q150 190 90 180 Q30 170 50 100 Q60 50 100 40 Z" fill="#FFB703" {...ol} />
    <path d="M60 110 Q70 160 110 170" stroke="#F28C28" strokeWidth="14" fill="none" opacity=".6" />
    <path d="M100 42 Q120 10 160 16 Q140 46 100 42 Z" fill={C.green} {...ol} />
  </>),
  mace: () => g(<>
    <rect x="92" y="90" width="16" height="104" rx="6" fill="#8B5A2B" {...ol} />
    <circle cx="100" cy="66" r="52" fill={C.gold} {...ol} />
    <path d="M52 56 Q100 76 148 56 M52 80 Q100 100 148 80" stroke={C.goldDeep} strokeWidth="6" fill="none" />
    <path d="M86 20 L100 0 L114 20 Z" fill={C.gold} {...ol} />
  </>),
  bow: () => g(<>
    <path d="M60 10 Q170 100 60 190" stroke="#8B4513" strokeWidth="10" fill="none" {...{ strokeLinecap: "round" }} />
    <path d="M60 10 L60 190" stroke={INK} strokeWidth="2.5" />
    <path d="M20 100 L170 100" stroke={INK} strokeWidth="5" /><path d="M170 100 L150 88 L150 112 Z" fill="#C0C0C0" {...ol} />
  </>),
  conch: () => g(<>
    <path d="M40 110 Q60 40 140 50 Q190 70 170 120 Q150 170 90 160 Q50 150 40 110 Z" fill="#FFF8EC" {...ol} />
    <path d="M150 70 Q120 90 140 110 Q160 120 160 100 M70 120 Q100 110 130 130" stroke="#D9C9A8" strokeWidth="5" fill="none" />
    <path d="M40 110 L10 130 L40 130 Z" fill="#FFF8EC" {...ol} />
  </>),
  butter_pot: ({ t }) => g(<>
    <path d="M40 90 Q20 170 100 186 Q180 170 160 90 Z" fill="#B5542C" {...ol} />
    <path d="M40 104 Q100 120 160 104" stroke={C.gold} strokeWidth="6" fill="none" />
    <ellipse cx="100" cy="86" rx="64" ry="18" fill="#FFF8EC" {...ol} />
    <path d="M60 80 Q80 40 100 60 Q120 30 140 80 Z" fill="#FFF8EC" {...ol} />
    <path d={`M140 90 q6 ${14 + Math.sin(t * 2) * 6} 0 ${24 + Math.sin(t * 2) * 6} q-6 -8 0 -${24 + Math.sin(t * 2) * 6}`} fill="#FFF8EC" {...ol} strokeWidth={2} />
  </>),
  flute: () => g(<>
    <rect x="-80" y="-8" width="170" height="16" rx="8" fill="#C98B1E" {...ol} transform="translate(100 110) rotate(-30)" />
    {[-40, -15, 10, 35].map((x) => <circle key={x} cx={x} cy="0" r="3.5" fill={INK} transform="translate(100 110) rotate(-30)" />)}
    <path d="M150 60 Q190 30 180 0 Q150 20 150 60 Z" fill={C.green} {...ol} strokeWidth={2} /><circle cx="172" cy="26" r="7" fill="#1F4FBF" />
  </>),
  poison_cup: ({ t }) => g(<>
    {[0, 1, 2].map((i) => <path key={i} d={`M${80 + i * 20} 90 q${Math.sin(t * 2 + i) * 14} -30 0 -60 q${-Math.sin(t * 2 + i) * 14} -20 0 -40`} stroke="#6BE36B" strokeWidth="7" fill="none" opacity=".75" strokeLinecap="round" />)}
    <path d="M30 100 Q40 180 100 182 Q160 180 170 100 Z" fill="#7A5A2A" {...ol} />
    <ellipse cx="100" cy="100" rx="70" ry="16" fill="#3D1A5E" {...ol} />
    <ellipse cx="90" cy="98" rx="20" ry="5" fill="#7B2CBF" />
  </>),
  lamp: ({ t }) => g(<>{flame(100, 112, 1.3, t)}<path d="M40 120 Q100 180 160 120 Z" fill="#B5542C" {...ol} /><path d="M40 120 L160 120" stroke={C.gold} strokeWidth="5" /></>),
  lotus: () => g(<>
    {[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M100 160 Q70 100 100 40 Q130 100 100 160 Z" fill={a === 0 ? "#FF8FB1" : "#F26C9A"} {...ol} strokeWidth={2.4} transform={`rotate(${a} 100 160)`} />)}
    <ellipse cx="100" cy="166" rx="70" ry="14" fill={C.green} {...ol} />
  </>),
  trishul: () => g(<>
    <rect x="94" y="60" width="12" height="140" fill="#8C8C9C" {...ol} />
    <path d="M100 0 L112 40 L100 70 L88 40 Z M50 20 Q50 70 100 74 Q150 70 150 20 Q140 56 100 56 Q60 56 50 20 Z" fill="#C8C8D8" {...ol} />
    <path d="M86 110 L114 110 L86 140 L114 140 Z" fill="#B5542C" {...ol} />
  </>),
  modak: () => g(<>
    <ellipse cx="100" cy="172" rx="90" ry="20" fill={C.gold} {...ol} />
    {[[60, 160], [100, 160], [140, 160], [80, 120], [120, 120], [100, 82]].map(([x, y], i) => <path key={i} d={`M${x - 24} ${y} Q${x - 22} ${y - 30} ${x} ${y - 44} Q${x + 22} ${y - 30} ${x + 24} ${y} Q${x} ${y + 8} ${x - 24} ${y} Z`} fill="#FFF3D6" {...ol} strokeWidth={2.4} />)}
  </>),
  crown: () => g(<>
    <path d="M30 150 L36 60 L70 100 L100 30 L130 100 L164 60 L170 150 Z" fill={C.gold} {...ol} />
    <rect x="26" y="140" width="148" height="26" rx="6" fill={C.goldDeep} {...ol} />
    {[70, 100, 130].map((x, i) => <circle key={x} cx={x} cy="120" r="10" fill={i === 1 ? "#D62839" : C.green} {...ol} strokeWidth={2} />)}
  </>),
  book: () => g(<>
    <path d="M10 60 Q55 40 100 64 Q145 40 190 60 L190 170 Q145 150 100 174 Q55 150 10 170 Z" fill="#B3202E" {...ol} />
    <path d="M20 58 Q58 42 100 62 L100 160 Q58 142 20 158 Z M180 58 Q142 42 100 62 L100 160 Q142 142 180 158 Z" fill="#FFF3D6" {...ol} strokeWidth={2.4} />
    {[80, 98, 116].map((y) => <path key={y} d={`M34 ${y} Q60 ${y - 8} 88 ${y + 2} M112 ${y + 2} Q140 ${y - 8} 166 ${y}`} stroke="#B5742C" strokeWidth="4" fill="none" />)}
  </>),
  laptop: ({ t }) => g(<>
    <rect x="30" y="40" width="140" height="96" rx="8" fill="#2A2E3E" {...ol} />
    <rect x="40" y="50" width="120" height="76" fill={`rgba(140,200,255,${0.75 + Math.sin(t * 3) * 0.1})`} />
    {[64, 80, 96].map((y, i) => <rect key={y} x="50" y={y} width={[80, 60, 90][i]} height="7" rx="3" fill="#3E6FA8" />)}
    <path d="M10 150 L30 136 L170 136 L190 150 Z" fill="#9AA0B4" {...ol} />
  </>),
  phone: ({ t }) => g(<>
    <rect x="60" y="20" width="80" height="160" rx="14" fill="#1C1C28" {...ol} />
    <rect x="68" y="34" width="64" height="130" rx="6" fill="#7FC8FF" />
    {[0, 1, 2].map((i) => <rect key={i} x="74" y={44 + i * 36 + ((t * 20) % 36)} width="52" height="26" rx="5" fill="#fff" opacity=".85" />)}
    <circle cx="132" cy="32" r="12" fill="#E5484D" {...ol} strokeWidth={2} />
  </>),
  garland: () => g(<>
    {[...Array(13)].map((_, i) => { const a = Math.PI * (0.05 + (i / 12) * 0.9); return <circle key={i} cx={100 - Math.cos(a) * 80} cy={20 + Math.sin(a) * 150} r="14" fill={i % 2 ? "#FF8A00" : "#FFB703"} stroke="#C2570C" strokeWidth="2" />; })}
  </>),
  coins: ({ t }) => g(<>
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx="100" cy={170 - i * 16} rx="54" ry="16" fill={C.gold} {...ol} strokeWidth={2.4} />)}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${40 + i * 60} ${60 + Math.sin(t * 3 + i * 2) * 14})`}><circle r="18" fill={C.yellow} {...ol} strokeWidth={2.4} /><text y="7" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.goldDeep}>₹</text></g>)}
  </>),
  ring: ({ t }) => g(<>
    <circle cx="100" cy="120" r="50" fill="none" stroke={INK} strokeWidth="24" /><circle cx="100" cy="120" r="50" fill="none" stroke={C.gold} strokeWidth="17" />
    <path d="M80 70 L100 40 L120 70 L100 84 Z" fill="#5FD3E8" {...ol} />
    <path d={`M140 40 l6 ${12} l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 l12 -6 Z`} fill="#fff" opacity={0.5 + Math.sin(t * 5) * 0.5} />
  </>),
  sword: () => g(<>
    <path d="M60 170 Q120 120 170 20 Q150 110 76 182 Z" fill="#D8DCE8" {...ol} />
    <rect x="30" y="160" width="60" height="14" rx="6" fill={C.gold} {...ol} transform="rotate(-40 60 167)" />
    <rect x="28" y="172" width="16" height="30" rx="6" fill="#6B3A1E" {...ol} transform="rotate(-40 36 187)" />
  </>),
  fire: ({ t }) => g(<>
    <path d="M10 150 L190 150 L170 196 L30 196 Z" fill="#9B3A1E" {...ol} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 42} y="158" width="36" height="14" fill="#C2570C" {...ol} strokeWidth={2} />)}
    {[[60, 150, 1.6], [100, 150, 2.4], [140, 150, 1.7]].map(([x, y, s], i) => flame(x, y, s, t, i))}
  </>),
  sanjeevani: ({ t }) => g(<>
    <path d="M10 170 L60 70 L90 100 L120 30 L190 170 Z" fill="#6B8E4E" {...ol} />
    <path d="M120 30 L140 70 L120 64 L104 72 Z" fill="#fff" {...ol} strokeWidth={2} />
    {[[50, 140], [90, 130], [130, 120], [150, 150], [80, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7 + Math.sin(t * 4 + i) * 2} fill="#B8FF6B" stroke="#fff" strokeWidth="2" />)}
    <rect x="0" y="166" width="200" height="16" rx="8" fill="#5A3A1E" {...ol} />
  </>),
};
// big / special props get their own placement
const SPECIAL = new Set(["govardhan", "rain", "chariot", "boat", "bridge_stones", "fire"]);

const Govardhan: React.FC<{ t: number }> = ({ t }) => g(<>
  <path d="M20 250 Q40 120 160 90 Q240 20 320 80 Q460 110 500 250 Z" fill="#7A8E4E" {...ol} />
  <path d="M320 80 Q460 110 500 250 L380 250 Q420 160 320 80 Z" fill="rgba(0,0,0,.18)" />
  <path d="M20 250 Q260 290 500 250 Q480 300 260 310 Q40 300 20 250 Z" fill="#8B6B4A" {...ol} />
  {[[120, 140], [200, 100], [300, 90], [390, 140], [250, 170]].map(([x, y], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.5 + i) * 4})`}>
      <rect x="-5" y="0" width="10" height="34" fill="#6B3A1E" {...ol} strokeWidth={2} /><circle cy="-6" r="24" fill="#2E8B57" {...ol} strokeWidth={2.4} />
    </g>
  ))}
</>, "0 0 520 320");

const Rain: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <rect width="1080" height="1920" fill="#203050" opacity=".35" />
    {[...Array(60)].map((_, i) => {
      const x = (i * 173) % 1180 - 50, y = ((t * 1400 + i * 311) % 2100) - 100;
      return <path key={i} d={`M${x} ${y} l-18 60`} stroke="#CFE6FF" strokeWidth="4" opacity=".55" strokeLinecap="round" />;
    })}
    {[[100, 320], [480, 280], [860, 330]].map(([x, y], i) => <ellipse key={i} cx={x + Math.sin(t * 0.4 + i) * 30} cy={y} rx="300" ry="110" fill="#3A4260" opacity=".85" />)}
  </svg>
);

const BridgeStones: React.FC<{ t: number }> = ({ t }) => g(<>
  {[...Array(7)].map((_, i) => (
    <g key={i} transform={`translate(${70 + i * 150} ${60 + Math.sin(t * 1.5 + i) * 6})`}>
      <ellipse rx="68" ry="38" fill="#9C8E80" {...ol} /><ellipse cx="-14" cy="-10" rx="30" ry="12" fill="#B8AC9E" />
      <text y="14" textAnchor="middle" fontSize="34" fontWeight="800" fill="#7A1F2B">राम</text>
    </g>
  ))}
</>, "0 0 1080 120");

const Boat: React.FC<{ t: number }> = ({ t }) => g(<>
  <g transform={`rotate(${Math.sin(t * 1.4) * 2} 300 100)`}>
    <path d="M10 60 Q300 90 590 60 Q540 150 300 156 Q60 150 10 60 Z" fill="#8B4513" {...ol} />
    <path d="M40 80 Q300 108 560 80" stroke={C.gold} strokeWidth="8" fill="none" />
  </g>
</>, "0 0 600 170");

// woven cot under sleeping figures, viewBox 0 0 600 160, bottom = ground
const Charpai: React.FC = () => g(<>
  <ellipse cx="300" cy="152" rx="300" ry="10" fill="rgba(0,0,0,.3)" />
  {[30, 570].map((x) => <rect key={x} x={x - 12} y="40" width="24" height="115" rx="6" fill="#6B3A1E" {...ol} />)}
  <rect x="10" y="30" width="580" height="34" rx="10" fill="#8B5A2B" {...ol} />
  <path d="M30 40 L570 40" stroke="#E9D3A8" strokeWidth="10" strokeDasharray="14 8" />
  <rect x="40" y="0" width="120" height="36" rx="16" fill="#FFF8EC" {...ol} />
  <path d="M150 34 L580 34" stroke={C.maroon} strokeWidth="8" />
</>, "0 0 600 160");

// ---------- the layer ----------
export type CastSpec = { cast: string[]; action: string; props: string[] };
type Slot = { x: number; h: number; z: number };
const SLOTS: Record<number, Slot[]> = {
  1: [{ x: 540, h: 920, z: 2 }],
  2: [{ x: 370, h: 900, z: 2 }, { x: 770, h: 790, z: 1 }],
  3: [{ x: 540, h: 900, z: 2 }, { x: 220, h: 720, z: 1 }, { x: 860, h: 720, z: 1 }],
  4: [{ x: 430, h: 860, z: 3 }, { x: 160, h: 640, z: 1 }, { x: 740, h: 700, z: 2 }, { x: 950, h: 600, z: 0 }],
};

export const CastLayer: React.FC<{ t: number; local: number; spec: CastSpec; ground?: number; silhouette?: boolean; scale?: number }> = ({ t, spec, ground = 1430, silhouette, scale = 1 }) => {
  const cast = spec.cast.filter((c) => KNOWN.has(c)).slice(0, 4);
  const action = spec.action;
  const props = spec.props;
  const slots = SLOTS[cast.length] ?? [];
  const boxes = cast.map((n, i) => {
    const s = slots[i];
    const act = i === 0 ? action : action === "embrace" || action === "dance" || action === "pray" ? action : "stand";
    const d = DIM(n, act);
    const h = s.h * d.k * scale * (i === 0 && props.includes("govardhan") ? 0.8 : 1), w = h * d.asp;
    let x = s.x;
    if (action === "embrace" && cast.length >= 2 && i < 2) x = i === 0 ? 460 : 640;
    if (action === "give" && cast.length >= 2 && i < 2) x = i === 0 ? 330 : 790;
    const bottom = ground + h * (d.sink ?? 0);
    return { n, i, act, left: x - w / 2, top: bottom - h, w, h, z: s.z, rig: !(DEITIES.includes(n) || n === "arjun") };
  });
  const f = boxes[0];
  const hand = props.filter((p) => PROPS[p] && !SPECIAL.has(p) && !(p === "phone" && f?.n.startsWith("modern")) && !(p === "flute" && f?.n === "krishna"));
  const propSize = f ? Math.min(220, Math.max(140, f.w * 0.5)) : 180;

  const fig = boxes.slice().sort((a, b) => a.z - b.z).map((b) => (
    <div key={b.i} style={{ position: "absolute", left: b.left, top: b.top, width: b.w, height: b.h, zIndex: 10 + b.z, transformOrigin: b.act === "fly" || b.act === "sleep" ? "50% 50%" : "50% 80%", transform: actionXf(b.act, t, b.i * 1.7, b.rig || b.n === "sage"),
      filter: silhouette ? "brightness(0) drop-shadow(0 0 16px #F6C453)" : undefined }}>
      {b.act === "fly" && <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: "-10%", top: "75%", width: "120%", height: "60%", overflow: "visible" }}>
        {[20, 45, 70].map((x, k) => <path key={x} d={`M${x} ${10 + ((t * 80 + k * 30) % 60)} l0 30`} stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />)}
      </svg>}
      <Character n={b.n} t={t} action={b.act} o={b.i * 1.7} props={props} />
      {b.act === "cry" && !b.rig && [0.42, 0.58].map((x, k) => <div key={k} style={{ position: "absolute", left: `${x * 100}%`, top: `${23 + ((t * 30 + k * 10) % 12)}%`, width: 14, height: 20, borderRadius: "50% 50% 50% 50% / 30% 30% 70% 70%", background: "#9BD3FF", border: `2px solid ${INK}` }} />)}
      {b.act === "sleep" && b.i === 0 && null}
    </div>
  ));

  const handProps = f ? hand.slice(0, 3).map((p, k) => {
    const P = PROPS[p];
    let x = f.left + f.w * (k % 2 ? 0.05 : 0.95), y = f.top + f.h * 0.48 - Math.floor(k / 2) * propSize * 0.8;
    if (action === "give" && boxes[1]) { x = (f.left + f.w + boxes[1].left) / 2; y = f.top + f.h * 0.5; }
    if (action === "lift" && !props.includes("govardhan") && k === 0) { x = f.left + f.w * 0.7; y = f.top - propSize * 0.3; }
    if (action === "fly" && k === 0) { x = f.left + f.w * 0.5 + f.h * 0.4; y = f.top + f.h * 0.5 - 200 - f.h * 0.22; }
    if (f.n.startsWith("modern") && p === "laptop") { x = f.left + f.w / 2; y = f.top + f.h * 0.86; }
    return <div key={p} style={{ position: "absolute", left: x - propSize / 2, top: y - propSize / 2, width: propSize, height: propSize, zIndex: 20, transform: `translateY(${Math.sin(t * 2 + k) * 6}px)` }}><P t={t} /></div>;
  }) : null;

  return (
    <>
      {props.includes("chariot") && <div style={{ position: "absolute", left: 140, top: ground - 540, width: 800, height: 560, zIndex: 5 }}><Chariot t={t} /></div>}
      {props.includes("boat") && <div style={{ position: "absolute", left: 140, top: ground - 120, width: 800, height: 230, zIndex: 25 }}><Boat t={t} /></div>}
      {boxes.filter((b) => b.act === "sleep").map((b) => <div key={`bed${b.i}`} style={{ position: "absolute", left: b.left + b.w / 2 - b.h * 0.5, top: ground - 150, width: b.h, height: 160, zIndex: 9 }}><Charpai /></div>)}
      {fig}
      {f && props.includes("govardhan") && <div style={{ position: "absolute", left: f.left + f.w * 0.5 - 340 + f.w * 0.2, top: f.top - 290, width: 680, height: 420, zIndex: 30, transform: `translateY(${Math.sin(t * 1.5) * 4}px)` }}><Govardhan t={t} /></div>}
      {props.includes("fire") && <div style={{ position: "absolute", left: 540 - 130, top: ground - 160, width: 260, height: 260, zIndex: 26 }}>{PROPS.fire({ t })}</div>}
      {props.includes("bridge_stones") && <div style={{ position: "absolute", left: 0, top: ground - 90, width: 1080, height: 120, zIndex: 26 }}><BridgeStones t={t} /></div>}
      {handProps}
      {props.includes("rain") && <div style={{ position: "absolute", inset: 0, zIndex: 40 }}><Rain t={t} /></div>}
    </>
  );
};
