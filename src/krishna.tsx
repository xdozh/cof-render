// Krishna v2 — Indian folk-art style: dark outlines, almond kajal eyes, ornate mukut, pitambar with border,
// jointed arms (shoulder -> elbow -> hand), vaijayanti mala, cel shading. All parts idle-animate from `t`.
import React from "react";
import { C } from "./art";

const INK = "#2B1408";
const SW = 3.2; // outline width
const ol = { stroke: INK, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const blink = (t: number) => ((t % 4.3) > 4.15 ? 0.12 : 1);

// one arm segment chain: upper arm rotates at shoulder, forearm at elbow, hand at wrist
const Arm: React.FC<{ sx: number; sy: number; a1: number; a2: number; side: 1 | -1; children?: React.ReactNode }> = ({ sx, sy, a1, a2, side, children }) => (
  <g transform={`rotate(${a1} ${sx} ${sy})`}>
    {/* upper arm */}
    <path d={`M${sx - 17} ${sy} Q${sx - 20} ${sy + 60} ${sx - 13} ${sy + 105} L${sx + 13} ${sy + 105} Q${sx + 20} ${sy + 60} ${sx + 17} ${sy} Z`} fill="url(#kSkin2)" {...ol} />
    {/* bajuband (armlet) */}
    <rect x={sx - 18} y={sy + 38} width="36" height="11" rx="5" fill={C.gold} {...ol} strokeWidth={2} />
    <circle cx={sx} cy={sy + 43} r="4" fill="#D62839" />
    <g transform={`rotate(${a2} ${sx} ${sy + 105})`}>
      {/* forearm */}
      <path d={`M${sx - 13} ${sy + 105} Q${sx - 14} ${sy + 150} ${sx - 10} ${sy + 190} L${sx + 10} ${sy + 190} Q${sx + 14} ${sy + 150} ${sx + 13} ${sy + 105} Z`} fill="url(#kSkin2)" {...ol} />
      {/* bangles */}
      <rect x={sx - 12} y={sy + 172} width="24" height="7" rx="3" fill={C.gold} {...ol} strokeWidth={1.8} />
      <rect x={sx - 12} y={sy + 180} width="24" height="6" rx="3" fill="#D62839" {...ol} strokeWidth={1.8} />
      {/* hand (mitten with thumb) */}
      <g transform={`translate(${sx} ${sy + 200})`}>
        <path d={`M-13 -12 Q-16 18 -6 30 Q6 36 13 22 Q16 4 13 -12 Z`} fill="url(#kSkin2)" {...ol} />
        <path d={`M${side * 12} -4 Q${side * 24} 2 ${side * 20} 14`} fill="url(#kSkin2)" {...ol} />
        {children}
      </g>
    </g>
  </g>
);

export const KrishnaV2: React.FC<{ t: number; pose?: "flute" | "bless" | "wave"; glow?: number }> = ({ t, pose = "bless", glow = 1 }) => {
  const breath = Math.sin(t * 2) * 3;
  const sway = Math.sin(t * 0.8) * 2.5;
  const eye = blink(t);
  const head = Math.sin(t * 0.7) * 2.5;
  // pose angles: [left a1, left a2, right a1, right a2]
  const wave = Math.sin(t * 6) * 12;
  const P = {
    bless: [12, -8, -28 + Math.sin(t * 1.4) * 3, -125],
    wave: [12, -8, -40 + wave * 0.4, -120 + wave],
    flute: [-55, -95, 35, 105],
  }[pose];

  return (
    <svg viewBox="0 0 400 820" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="kHalo2">
          <stop offset="0" stopColor="#FFF8D6" stopOpacity={0.95 * glow} />
          <stop offset="0.4" stopColor={C.gold} stopOpacity={0.6 * glow} />
          <stop offset="1" stopColor={C.saffron} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kSkin2" x1="0" x2="1">
          <stop offset="0" stopColor="#4A86F0" /><stop offset="0.65" stopColor="#3A6FD6" /><stop offset="1" stopColor="#2B56B0" />
        </linearGradient>
        <linearGradient id="pitambar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFD84D" /><stop offset="1" stopColor="#F5A623" />
        </linearGradient>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="2.2" fill="#E07A12" opacity=".7" />
        </pattern>
        <pattern id="border" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#B3122E" /><path d="M0 11 L11 0 L22 11 L11 22 Z" fill={C.gold} />
        </pattern>
      </defs>

      {/* halo + rays */}
      <circle cx="200" cy="175" r={165 + Math.sin(t * 2) * 6} fill="url(#kHalo2)" />
      <circle cx="200" cy="175" r="118" fill="none" stroke={C.gold} strokeWidth="5" opacity={0.75 * glow} />
      {[...Array(32)].map((_, i) => (
        <path key={i} d="M200 42 L195 22 L200 6 L205 22 Z" fill={C.gold} opacity={0.65 * glow} transform={`rotate(${i * 11.25 + t * 6} 200 175)`} />
      ))}

      <g transform={`translate(${sway} ${breath * 0.25})`}>
        {/* ---- legs + pitambar ---- */}
        <path d="M128 440 Q112 610 132 760 L196 760 L200 560 L204 760 L268 760 Q288 610 272 440 Z" fill="url(#pitambar)" {...ol} />
        <path d="M128 440 Q112 610 132 760 L196 760 L200 560 L204 760 L268 760 Q288 610 272 440 Z" fill="url(#dots)" />
        {/* pleats */}
        <path d="M200 470 L200 560 M178 480 Q170 620 160 750 M222 480 Q230 620 240 750" stroke="#C47A0E" strokeWidth="3" fill="none" />
        {/* borders at hem */}
        <rect x="130" y="738" width="66" height="22" fill="url(#border)" {...ol} strokeWidth={2} />
        <rect x="204" y="738" width="66" height="22" fill="url(#border)" {...ol} strokeWidth={2} />
        {/* patka (front sash) */}
        <path d="M184 445 L216 445 L226 640 L200 665 L174 640 Z" fill="#C2183A" {...ol} />
        <path d="M184 470 L216 470 M181 520 L219 520 M178 580 L222 580" stroke={C.gold} strokeWidth="4" />
        {/* feet + anklets */}
        {[163, 237].map((x) => (
          <g key={x}>
            <path d={`M${x - 30} 772 Q${x} 752 ${x + 30} 772 Q${x + 26} 782 ${x} 782 Q${x - 26} 782 ${x - 30} 772 Z`} fill="url(#kSkin2)" {...ol} />
            <rect x={x - 22} y="758" width="44" height="8" rx="4" fill={C.gold} {...ol} strokeWidth={1.6} />
          </g>
        ))}

        <g transform={`translate(0 ${-breath * 0.35})`}>
          {/* back arm (left) drawn behind torso */}
          <Arm sx={140} sy={272} a1={P[0]} a2={P[1]} side={-1} />

          {/* ---- torso ---- */}
          <path d="M136 262 Q200 238 264 262 Q280 350 270 448 Q200 466 130 448 Q120 350 136 262 Z" fill="url(#kSkin2)" {...ol} />
          {/* cel shade */}
          <path d="M232 262 Q262 262 264 262 Q280 350 270 448 Q250 455 236 456 Q252 360 232 262 Z" fill="#244A9A" opacity=".45" />
          {/* waist cloth band */}
          <path d="M130 430 Q200 452 270 430 L272 452 Q200 474 128 452 Z" fill={C.gold} {...ol} strokeWidth={2.4} />
          {/* uttariya scarf across chest */}
          <path d="M136 268 Q200 330 268 300 L272 330 Q205 370 132 300 Z" fill="#FF8A1F" {...ol} />
          <path d="M136 268 Q100 360 112 470" stroke="#FF8A1F" strokeWidth="18" fill="none" strokeLinecap="round" />
          {/* necklaces */}
          <path d="M160 262 Q200 300 240 262" stroke={C.gold} strokeWidth="8" fill="none" {...{ strokeLinecap: "round" as const }} />
          <circle cx="200" cy="292" r="9" fill="#D62839" stroke={C.gold} strokeWidth="3" />
          {/* vaijayanti mala to knees */}
          {[...Array(17)].map((_, i) => {
            const a = i / 16, x = 150 + a * 100, y = 270 + Math.sin(a * Math.PI) * 300;
            return <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 9 : 6.5} fill={["#FFFFFF", "#D62839", "#FFD23F", "#2E8B57"][i % 4]} {...ol} strokeWidth={1.6} />;
          })}

          {/* front arm (right) */}
          <Arm sx={262} sy={272} a1={P[2]} a2={P[3]} side={1}>
            {pose === "bless" && <circle cx="0" cy="6" r="5" fill="#D62839" opacity=".85" />}
          </Arm>

          {/* flute across both hands */}
          {pose === "flute" && (
            <g transform="rotate(-18 200 300)">
              <rect x="90" y="292" width="230" height="13" rx="6.5" fill="#8B5A2B" {...ol} strokeWidth={2.2} />
              {[130, 160, 190, 220].map((x) => <circle key={x} cx={x} cy="298.5" r="2.6" fill={INK} />)}
              <path d="M300 292 l12 -10 M300 305 l14 6" stroke="#D62839" strokeWidth="4" />
            </g>
          )}

          {/* ---- head ---- */}
          <g transform={`rotate(${head} 200 245)`}>
            <path d="M184 222 L184 258 L216 258 L216 222 Z" fill="url(#kSkin2)" {...ol} />
            {/* back hair */}
            <path d="M136 160 Q128 250 152 282 Q170 262 168 200 Z" fill="#14121F" {...ol} />
            <path d="M264 160 Q272 250 248 282 Q230 262 232 200 Z" fill="#14121F" {...ol} />
            {/* face */}
            <path d="M140 165 Q140 102 200 100 Q260 102 260 165 Q258 212 228 236 Q200 252 172 236 Q142 212 140 165 Z" fill="url(#kSkin2)" {...ol} />
            {/* front hair fringe */}
            <path d="M142 150 Q160 112 200 110 Q240 112 258 150 Q238 132 222 136 Q210 124 200 132 Q188 124 176 136 Q160 132 142 150 Z" fill="#14121F" {...ol} strokeWidth={2.4} />
            {/* mukut (crown) */}
            <path d="M146 124 Q148 84 162 70 L172 96 L186 56 L200 86 L214 56 L228 96 L238 70 Q252 84 254 124 Q200 108 146 124 Z" fill={C.gold} {...ol} />
            <path d="M150 116 Q200 102 250 116" stroke="#B3122E" strokeWidth="6" fill="none" />
            {[170, 200, 230].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 92 : 100} r={i === 1 ? 9 : 6} fill={i === 1 ? "#D62839" : "#2E8B57"} {...ol} strokeWidth={1.8} />)}
            {/* peacock feather */}
            <g transform={`rotate(${14 + Math.sin(t * 1.3) * 4} 228 70)`}>
              <path d="M226 74 Q238 22 232 -26" stroke="#1F7A4D" strokeWidth="4" fill="none" />
              {[...Array(7)].map((_, i) => <path key={i} d={`M231 ${-6 + i * 10} l${i % 2 ? 14 : -14} -8`} stroke="#2E8B57" strokeWidth="3" />)}
              <ellipse cx="233" cy="-22" rx="18" ry="27" fill="#2E8B57" {...ol} strokeWidth={2} />
              <ellipse cx="233" cy="-19" rx="11" ry="17" fill="#1BA3B8" />
              <ellipse cx="233" cy="-16" rx="6" ry="9" fill="#1A2E78" />
              <ellipse cx="233" cy="-15" rx="2.5" ry="3.5" fill="#F6C453" />
            </g>
            {/* tilak (Vaishnava U + red line) */}
            <path d="M190 128 Q192 152 200 156 Q208 152 210 128" stroke="#FFF3D6" strokeWidth="4" fill="none" />
            <path d="M200 132 L200 154" stroke="#D62839" strokeWidth="4" strokeLinecap="round" />
            {/* eyebrows */}
            <path d="M160 160 Q175 150 190 158" stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M210 158 Q225 150 240 160" stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* almond eyes with kajal wing */}
            <g transform={`translate(0 175) scale(1 ${eye}) translate(0 -175)`}>
              {[176, 224].map((cx, i) => (
                <g key={cx}>
                  <path d={`M${cx - 17} 175 Q${cx} 162 ${cx + 17} 175 Q${cx} 186 ${cx - 17} 175 Z`} fill="#FFFDF5" stroke="#14121F" strokeWidth="3" />
                  <circle cx={cx + (i ? -2 : 2)} cy="175" r="6.5" fill="#2A1A10" />
                  <circle cx={cx + (i ? -4 : 0)} cy="172.5" r="2" fill="#fff" />
                  <path d={i ? `M${cx + 17} 175 l9 -4` : `M${cx - 17} 175 l-9 -4`} stroke="#14121F" strokeWidth="3" strokeLinecap="round" />
                </g>
              ))}
            </g>
            {/* nose + smile */}
            <path d="M200 180 Q196 198 203 202" stroke="#1F3F86" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M186 214 Q200 224 214 214" stroke="#B3122E" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M190 215 Q200 219 210 215" stroke="#E5484D" strokeWidth="3" fill="none" />
            {/* makara kundala earrings, swinging */}
            {[140, 260].map((x, i) => (
              <g key={x} transform={`rotate(${Math.sin(t * 2 + i) * 6} ${x} 190)`}>
                <path d={`M${x} 190 L${x} 202`} stroke={C.gold} strokeWidth="3" />
                <path d={`M${x - 9} 202 Q${x} 224 ${x + 9} 202 Z`} fill={C.gold} {...ol} strokeWidth={1.6} />
                <circle cx={x} cy="226" r="4" fill="#D62839" />
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
};
