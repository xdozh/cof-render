// Modern Indian people + a forest sage, same folk-art language: ink outline, cel shade, idle breath/blink.
import React from "react";
import { C } from "./art";

export const INK = "#2B1408";
export const ol = { stroke: INK, strokeWidth: 3.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const blink = (t: number, o = 0) => (((t + o) % 4.1) > 3.96 ? 0.1 : 1);

// thick limb with ink outline: polyline drawn twice
const Limb: React.FC<{ pts: number[][]; w: number; fill: string }> = ({ pts, w, fill }) => {
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

const Arm: React.FC<{ s: number[]; e: number[]; h: number[]; shirt: string; skin: string; sleeve?: boolean }> = ({ s, e, h, shirt, skin, sleeve = true }) => (
  <>
    <Limb pts={[e, h]} w={30} fill={skin} />
    <Limb pts={[s, e]} w={sleeve ? 42 : 30} fill={sleeve ? shirt : skin} />
    <circle cx={h[0]} cy={h[1]} r={20} fill={skin} {...ol} />
  </>
);

export type Mood = "stressed" | "anxious" | "happy" | "content";
export type Pose = "headInHands" | "phone" | "smile" | "stretch" | "wave";

const ARMS: Record<Pose, number[][]> = {
  // [Lelbow, Lhand, Relbow, Rhand]
  headInHands: [[112, 500], [148, 205], [288, 500], [252, 205]],
  phone: [[118, 470], [182, 405], [282, 470], [218, 400]],
  smile: [[108, 440], [118, 580], [292, 440], [282, 580]],
  stretch: [[92, 175], [156, 60], [308, 175], [244, 60]],
  wave: [[108, 440], [118, 580], [330, 330], [338, 205]],
};

// viewBox 0 0 400 600, waist-up. Scenes hide the lower edge behind furniture.
export const Person: React.FC<{ t: number; g: "m" | "f"; pose: Pose; mood: Mood; shirt: string; skin?: string; kid?: boolean; o?: number }> = ({ t, g, pose, mood, shirt, skin = C.skin, kid = false, o = 0 }) => {
  const breath = Math.sin(t * 1.8 + o) * 3;
  const shade = "rgba(90,30,10,.28)";
  let A = ARMS[pose].map((p) => [...p]);
  if (pose === "stretch") { const k = Math.sin(t * 1.2) * 8; A[1][0] -= k; A[3][0] += k; A[1][1] += k; A[3][1] += k; }
  if (pose === "wave") { const k = Math.sin(t * 7) * 22; A[3][0] += k; }
  if (pose === "headInHands") { const k = Math.sin(t * 0.9) * 3; A[1][1] += k; A[3][1] += k; }
  const headY = pose === "headInHands" ? 14 : pose === "phone" ? 8 : 0;
  const tilt = pose === "headInHands" ? Math.sin(t * 0.9) * 2  : Math.sin(t * 0.7 + o) * 3;
  const eye = blink(t, o);
  const sL = [140, 300], sR = [260, 300];
  const hair = "#1E1410";
  const armsFront = pose !== "smile";
  const arms = (
    <>
      <Arm s={sL} e={A[0]} h={A[1]} shirt={shirt} skin={skin} sleeve={g === "m" || pose !== "stretch"} />
      <Arm s={sR} e={A[2]} h={A[3]} shirt={shirt} skin={skin} sleeve={g === "m" || pose !== "stretch"} />
    </>
  );
  const eyes = () => {
    if (mood === "happy" || mood === "content")
      return <path d="M164 182 Q176 170 188 182 M212 182 Q224 170 236 182" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
    if (mood === "stressed")
      return <path d="M164 178 L186 186 L166 192 M236 178 L214 186 L234 192" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const py = pose === "phone" ? 6 : 0;
    return (
      <g transform={`translate(0 184) scale(1 ${eye}) translate(0 -184)`}>
        {[176, 224].map((x) => <g key={x}><ellipse cx={x} cy="184" rx="11" ry="13" fill="#fff" {...ol} strokeWidth={2.4} /><circle cx={x} cy={184 + py} r="5.5" fill={INK} /></g>)}
      </g>
    );
  };
  const brows = mood === "happy" || mood === "content"
    ? "M160 160 Q176 152 190 158 M210 158 Q224 152 240 160"
    : "M160 166 Q174 160 190 152 M210 152 Q226 160 240 166"; // worried: inner ends up
  const mouth = {
    happy: <path d="M178 212 Q200 238 222 212 Q200 222 178 212 Z" fill="#8E2433" {...ol} strokeWidth={2.6} />,
    content: <path d="M184 214 Q200 228 216 214" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />,
    anxious: <path d="M186 222 Q200 214 214 222" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />,
    stressed: <path d="M182 222 Q191 214 200 222 Q209 230 218 222" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />,
  }[mood];

  return (
    <svg viewBox="0 0 400 600" width="100%" height="100%" style={{ overflow: "visible" }}>
      <g transform={kid ? "translate(200 600) scale(.82) translate(-200 -600)" : undefined}>
        {!armsFront && arms}
        <g transform={`translate(0 ${-breath})`}>
          {/* torso */}
          <path d="M84 640 Q86 340 140 290 Q200 270 260 290 Q314 340 316 640 Z" fill={shirt} {...ol} />
          <path d="M260 290 Q314 340 316 640 L270 640 Q280 420 252 300 Z" fill={shade} />
          {g === "m" ? (
            <>
              <path d="M170 282 L200 330 L230 282" fill="none" {...ol} />
              <path d="M168 280 L184 318 L200 296 L216 318 L232 280" fill={shirt} {...ol} strokeWidth={2.6} />
              {[350, 400, 450].map((y) => <circle key={y} cx="200" cy={y} r="4" fill={INK} />)}
            </>
          ) : (
            <>
              <path d="M166 284 Q200 334 234 284" fill={skin} {...ol} strokeWidth={2.6} />
              <path d="M92 380 Q200 450 312 330 L316 380 Q200 500 90 430 Z" fill={C.yellow} {...ol} strokeWidth={2.4} opacity=".95" />
              <path d="M150 284 Q200 360 250 284" stroke={C.gold} strokeWidth="5" fill="none" />
            </>
          )}
          {/* head */}
          <g transform={`translate(0 ${headY}) rotate(${tilt} 200 230)`}>
            {g === "f" && <path d="M126 190 Q116 92 200 88 Q284 92 274 190 Q290 300 256 336 L144 336 Q110 300 126 190 Z" fill={hair} {...ol} />}
            <rect x="182" y="222" width="36" height="58" fill={skin} {...ol} />
            <path d="M182 250 Q200 262 218 250 L218 266 Q200 276 182 266 Z" fill={shade} />
            {[140, 260].map((x) => <ellipse key={x} cx={x} cy="186" rx="13" ry="18" fill={skin} {...ol} />)}
            {g === "f" && [140, 260].map((x) => <circle key={x} cx={x} cy="212" r="7" fill={C.gold} {...ol} strokeWidth={2} />)}
            <ellipse cx="200" cy="178" rx="60" ry="68" fill={skin} {...ol} />
            <path d="M226 116 Q262 140 260 182 Q256 228 216 244 Q248 200 226 116 Z" fill={shade} />
            {g === "m" ? (
              <path d="M138 176 Q130 100 200 100 Q272 100 262 178 Q256 140 238 132 Q204 150 160 132 Q144 148 138 176 Z" fill={hair} {...ol} />
            ) : (
              <>
                <path d="M140 170 Q140 106 200 104 Q262 106 260 170 Q250 126 200 122 Q150 126 140 170 Z" fill={hair} {...ol} />
                <circle cx="200" cy="146" r="5" fill="#D62839" />
              </>
            )}
            <path d={brows} stroke={hair} strokeWidth="5" fill="none" strokeLinecap="round" />
            {eyes()}
            <path d="M198 190 Q194 204 202 206" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            {mouth}
            {(mood === "happy" || mood === "content") && [166, 234].map((x) => <ellipse key={x} cx={x} cy="206" rx="12" ry="7" fill="#F07A6A" opacity=".45" />)}
            {mood === "anxious" && <path d={`M256 ${140 + ((t * 30) % 30)} q8 14 0 20 q-8 -6 0 -20 Z`} fill="#9BD3FF" {...ol} strokeWidth={2} />}
            {pose === "phone" && <ellipse cx="200" cy="200" rx="64" ry="50" fill="#7FC8FF" opacity=".22" />}
          </g>
          {pose === "phone" && (
            <g>
              <rect x="166" y="318" width="68" height="112" rx="10" fill="#1C1C28" {...ol} />
              <rect x="172" y="326" width="56" height="94" rx="5" fill="#3A3F5C" />
            </g>
          )}
        </g>
        {armsFront && arms}
      </g>
    </svg>
  );
};

// seated meditating sage: viewBox 0 0 400 460
export const Sage: React.FC<{ t: number }> = ({ t }) => {
  const b = Math.sin(t * 1.4) * 3;
  return (
    <svg viewBox="0 0 400 460" width="100%" height="100%" style={{ overflow: "visible" }}>
      <ellipse cx="200" cy="440" rx="190" ry="22" fill="rgba(0,0,0,.3)" />
      {/* folded legs */}
      <path d="M30 420 Q60 340 200 350 Q340 340 370 420 Q300 448 200 440 Q100 448 30 420 Z" fill={C.saffron} {...ol} />
      <path d="M200 350 Q300 344 370 420 Q330 434 290 438 Q300 380 200 350 Z" fill="rgba(120,40,0,.25)" />
      {[110, 290].map((x) => <ellipse key={x} cx={x} cy="420" rx="34" ry="14" fill={C.skinShade} {...ol} />)}
      <g transform={`translate(0 ${-b})`}>
        <path d="M120 370 Q110 250 150 210 Q200 196 250 210 Q290 250 280 370 Z" fill={C.skin} {...ol} />
        <path d="M120 370 Q130 260 170 214 L250 210 Q200 290 280 370 Z" fill={C.saffron} {...ol} />
        <path d="M150 214 Q200 300 250 214" fill="none" stroke="#8B3A1A" strokeWidth="6" strokeDasharray="2 10" strokeLinecap="round" />
        {/* arms resting on knees, palms up */}
        {[[132, 230, 80, 330, 96, 392], [268, 230, 320, 330, 304, 392]].map(([a, b2, c, d, e, f], i) => (
          <g key={i}>
            <Limb pts={[[a, b2], [c, d], [e, f]]} w={30} fill={C.skin} />
            <circle cx={e} cy={f} r="16" fill={C.skin} {...ol} />
          </g>
        ))}
        {/* head, jata bun, beard */}
        <ellipse cx="200" cy="58" rx="36" ry="30" fill="#4A3A30" {...ol} />
        <rect x="186" y="150" width="28" height="40" fill={C.skin} {...ol} />
        <ellipse cx="200" cy="120" rx="52" ry="58" fill={C.skin} {...ol} />
        <path d="M150 104 Q156 70 200 68 Q244 70 250 104 Q230 84 200 86 Q170 84 150 104 Z" fill="#4A3A30" {...ol} />
        <path d="M152 130 Q150 230 200 250 Q250 230 248 130 Q236 166 200 166 Q164 166 152 130 Z" fill="#F4F1EA" {...ol} />
        <path d="M176 150 Q200 140 224 150" stroke="#E0DCD0" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M170 118 Q180 124 190 118 M210 118 Q220 124 230 118" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M182 92 L218 92 M184 100 L216 100" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="200" cy="96" r="5" fill="#D62839" />
      </g>
    </svg>
  );
};
