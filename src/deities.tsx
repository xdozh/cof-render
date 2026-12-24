// Shiva, Hanuman, Ganesha — same folk-art language as KrishnaV2: ink outlines, jointed arms, cel shade, idle motion.
import React from "react";
import { C } from "./art";

const INK = "#2B1408";
const ol = { stroke: INK, strokeWidth: 3.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const blink = (t: number, o = 0) => (((t + o) % 4.3) > 4.15 ? 0.12 : 1);

const Arm: React.FC<{ sx: number; sy: number; a1: number; a2: number; fill: string; thick?: number; children?: React.ReactNode }> = ({ sx, sy, a1, a2, fill, thick = 17, children }) => (
  <g transform={`rotate(${a1} ${sx} ${sy})`}>
    <path d={`M${sx - thick} ${sy} Q${sx - thick - 3} ${sy + 60} ${sx - 13} ${sy + 105} L${sx + 13} ${sy + 105} Q${sx + thick + 3} ${sy + 60} ${sx + thick} ${sy} Z`} fill={fill} {...ol} />
    <rect x={sx - 18} y={sy + 38} width="36" height="11" rx="5" fill={C.gold} {...ol} strokeWidth={2} />
    <g transform={`rotate(${a2} ${sx} ${sy + 105})`}>
      <path d={`M${sx - 13} ${sy + 105} Q${sx - 14} ${sy + 150} ${sx - 10} ${sy + 190} L${sx + 10} ${sy + 190} Q${sx + 14} ${sy + 150} ${sx + 13} ${sy + 105} Z`} fill={fill} {...ol} />
      <rect x={sx - 12} y={sy + 174} width="24" height="8" rx="3" fill={C.gold} {...ol} strokeWidth={1.8} />
      <g transform={`translate(${sx} ${sy + 200})`}>
        <path d="M-13 -12 Q-16 18 -6 30 Q6 36 13 22 Q16 4 13 -12 Z" fill={fill} {...ol} />
        {children}
      </g>
    </g>
  </g>
);

const Halo: React.FC<{ t: number; glow: number; cy?: number }> = ({ t, glow, cy = 175 }) => (
  <>
    <defs>
      <radialGradient id="dHalo"><stop offset="0" stopColor="#FFF8D6" stopOpacity={0.95 * glow} /><stop offset=".4" stopColor={C.gold} stopOpacity={0.6 * glow} /><stop offset="1" stopColor={C.saffron} stopOpacity="0" /></radialGradient>
    </defs>
    <circle cx="200" cy={cy} r={165 + Math.sin(t * 2) * 6} fill="url(#dHalo)" />
    <circle cx="200" cy={cy} r="118" fill="none" stroke={C.gold} strokeWidth="5" opacity={0.75 * glow} />
    {[...Array(32)].map((_, i) => <path key={i} d={`M200 ${cy - 133} L195 ${cy - 153} L200 ${cy - 169} L205 ${cy - 153} Z`} fill={C.gold} opacity={0.65 * glow} transform={`rotate(${i * 11.25 + t * 6} 200 ${cy})`} />)}
  </>
);

// shared lower body: dhoti with pattern + feet
const Lower: React.FC<{ cloth: string; pattern: React.ReactNode; skin: string }> = ({ cloth, pattern, skin }) => (
  <>
    <path d="M128 440 Q112 610 132 760 L196 760 L200 560 L204 760 L268 760 Q288 610 272 440 Z" fill={cloth} {...ol} />
    {pattern}
    <path d="M200 470 L200 560 M178 480 Q170 620 160 750 M222 480 Q230 620 240 750" stroke="rgba(0,0,0,.22)" strokeWidth="3" fill="none" />
    {[163, 237].map((x) => (
      <g key={x}>
        <path d={`M${x - 30} 772 Q${x} 752 ${x + 30} 772 Q${x + 26} 782 ${x} 782 Q${x - 26} 782 ${x - 30} 772 Z`} fill={skin} {...ol} />
        <rect x={x - 22} y="758" width="44" height="8" rx="4" fill={C.gold} {...ol} strokeWidth={1.6} />
      </g>
    ))}
  </>
);

const Torso: React.FC<{ skin: string; shade: string }> = ({ skin, shade }) => (
  <>
    <path d="M136 262 Q200 238 264 262 Q280 350 270 448 Q200 466 130 448 Q120 350 136 262 Z" fill={skin} {...ol} />
    <path d="M232 262 Q262 262 264 262 Q280 350 270 448 Q250 455 236 456 Q252 360 232 262 Z" fill={shade} opacity=".35" />
    <path d="M130 430 Q200 452 270 430 L272 452 Q200 474 128 452 Z" fill={C.gold} {...ol} strokeWidth={2.4} />
  </>
);

const Eyes: React.FC<{ t: number; y?: number; dx?: number; o?: number }> = ({ t, y = 175, dx = 24, o = 0 }) => (
  <g transform={`translate(0 ${y}) scale(1 ${blink(t, o)}) translate(0 ${-y})`}>
    {[200 - dx, 200 + dx].map((cx, i) => (
      <g key={cx}>
        <path d={`M${cx - 16} ${y} Q${cx} ${y - 13} ${cx + 16} ${y} Q${cx} ${y + 11} ${cx - 16} ${y} Z`} fill="#FFFDF5" stroke="#14121F" strokeWidth="3" />
        <circle cx={cx + (i ? -2 : 2)} cy={y} r="6" fill="#2A1A10" />
        <circle cx={cx + (i ? -4 : 0)} cy={y - 2.5} r="2" fill="#fff" />
      </g>
    ))}
  </g>
);

// ---------------- Shiva ----------------
export const Shiva: React.FC<{ t: number; glow?: number }> = ({ t, glow = 1 }) => {
  const SK = "#9DB8DC", SH = "#55739E";
  const b = Math.sin(t * 2) * 3;
  return (
    <svg viewBox="0 0 400 820" width="100%" height="100%" style={{ overflow: "visible" }}>
      <Halo t={t} glow={glow} />
      <g transform={`translate(${Math.sin(t * 0.8) * 2} 0)`}>
        {/* tiger-skin dhoti */}
        <Lower cloth="#E89A3C" skin={SK} pattern={[...Array(9)].map((_, i) => (
          <path key={i} d={`M${140 + (i % 3) * 45} ${480 + Math.floor(i / 3) * 90} q14 10 4 26`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
        ))} />
        <g transform={`translate(0 ${-b * 0.35})`}>
          {/* trishul in left hand, behind */}
          <g>
            <line x1="92" y1="40" x2="104" y2="770" stroke="#8A8F98" strokeWidth="8" />
            <path d="M74 70 Q92 40 92 10 Q92 40 110 70 M92 10 L92 70 M70 40 Q72 80 92 90 Q112 80 114 40" stroke="#B8BEC8" strokeWidth="7" fill="none" strokeLinecap="round" />
            {/* damru */}
            <g transform={`rotate(${Math.sin(t * 5) * 10} 96 130)`}>
              <path d="M80 112 L112 112 L98 130 L112 148 L80 148 L94 130 Z" fill="#8B5A2B" {...ol} strokeWidth={2} />
            </g>
          </g>
          <Arm sx={140} sy={272} a1={22} a2={-30} fill={SK} />
          <Torso skin={SK} shade={SH} />
          {/* rudraksha mala */}
          {[...Array(15)].map((_, i) => { const a = i / 14; return <circle key={i} cx={152 + a * 96} cy={270 + Math.sin(a * Math.PI) * 140} r="6" fill="#6B2E14" {...ol} strokeWidth={1.4} />; })}
          {/* serpent (Vasuki) around neck */}
          <path d={`M150 262 Q200 300 250 262 Q262 250 256 236`} stroke="#2E8B57" strokeWidth="14" fill="none" strokeLinecap="round" />
          <g transform={`rotate(${Math.sin(t * 2.5) * 6} 256 236)`}>
            <ellipse cx="258" cy="226" rx="13" ry="10" fill="#2E8B57" {...ol} strokeWidth={2} />
            <path d="M268 226 l10 -3 M268 228 l10 3" stroke="#D62839" strokeWidth="2" />
          </g>
          {/* right hand abhaya */}
          <Arm sx={262} sy={272} a1={-28 + Math.sin(t * 1.4) * 3} a2={-125} fill={SK} />
          {/* head */}
          <g transform={`rotate(${Math.sin(t * 0.7) * 2} 200 245)`}>
            <path d="M184 222 L184 258 L216 258 L216 222 Z" fill={SK} {...ol} />
            <path d="M140 165 Q140 102 200 100 Q260 102 260 165 Q258 212 228 236 Q200 252 172 236 Q142 212 140 165 Z" fill={SK} {...ol} />
            {/* jata (matted hair) piled high */}
            <path d="M146 132 Q140 60 200 38 Q260 60 254 132 Q230 112 200 116 Q170 112 146 132 Z" fill="#3A2416" {...ol} />
            <path d="M168 60 Q200 30 232 60 M160 90 Q200 66 240 90" stroke="#5A3A24" strokeWidth="5" fill="none" />
            {/* locks down shoulders */}
            <path d="M140 160 Q120 230 140 300" stroke="#3A2416" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M260 160 Q280 230 260 300" stroke="#3A2416" strokeWidth="16" fill="none" strokeLinecap="round" />
            {/* crescent moon */}
            <path d="M232 56 A20 20 0 1 0 252 80 A14 14 0 1 1 232 56 Z" fill="#FFF3C4" {...ol} strokeWidth={2} />
            {/* Ganga stream from jata */}
            <path d={`M196 40 Q${188 + Math.sin(t * 3) * 4} 20 200 0`} stroke="#7FD3F5" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".9" />
            {/* tripundra + third eye */}
            <path d="M172 136 L228 136 M170 145 L230 145 M172 154 L228 154" stroke="#F5F0E6" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="200" cy="145" rx="4" ry="9" fill="#D62839" />
            <path d="M164 162 Q178 156 190 162 M210 162 Q222 156 236 162" stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* half-closed meditative eyes */}
            {[176, 224].map((cx) => <path key={cx} d={`M${cx - 15} 178 Q${cx} 186 ${cx + 15} 178`} stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />)}
            <path d="M200 182 Q196 198 203 202" stroke={SH} strokeWidth="3" fill="none" />
            <path d="M188 214 Q200 222 212 214" stroke="#8E1F2F" strokeWidth="4" fill="none" strokeLinecap="round" />
            {[140, 260].map((x) => <circle key={x} cx={x} cy="200" r="9" fill="none" stroke={C.gold} strokeWidth="4" />)}
          </g>
        </g>
      </g>
    </svg>
  );
};

// ---------------- Hanuman ----------------
export const Hanuman: React.FC<{ t: number; glow?: number }> = ({ t, glow = 1 }) => {
  const SK = "#E8743B", SH = "#B04A1E", FACE = "#F6C89A";
  const b = Math.sin(t * 2) * 3;
  return (
    <svg viewBox="0 0 400 820" width="100%" height="100%" style={{ overflow: "visible" }}>
      <Halo t={t} glow={glow} />
      {/* tail curling up behind */}
      <path d={`M240 560 Q360 560 350 420 Q340 300 ${300 + Math.sin(t * 2) * 10} 250`} stroke={SK} strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d={`M240 560 Q360 560 350 420 Q340 300 ${300 + Math.sin(t * 2) * 10} 250`} stroke={INK} strokeWidth="24" fill="none" strokeLinecap="round" opacity=".25" />
      <g transform={`translate(${Math.sin(t * 0.8) * 2} 0)`}>
        <Lower cloth="#D62839" skin={SK} pattern={<path d="M130 740 L270 740" stroke={C.gold} strokeWidth="14" />} />
        <g transform={`translate(0 ${-b * 0.35})`}>
          <Arm sx={140} sy={272} a1={-8 + Math.sin(t * 1.4) * 3} a2={-120} fill={SK} thick={21} />
          <Torso skin={SK} shade={SH} />
          {/* janeu thread + muscular chest lines */}
          <path d="M150 268 Q210 340 262 440" stroke="#FFF3D6" strokeWidth="4" fill="none" />
          <path d="M170 320 Q185 335 200 322 Q215 335 230 320" stroke={SH} strokeWidth="3" fill="none" />
          {/* gada (mace) on right shoulder */}
          <g transform={`rotate(${-35 + Math.sin(t) * 2} 262 300)`}>
            <rect x="256" y="120" width="12" height="230" rx="5" fill="#8B5A2B" {...ol} strokeWidth={2.4} />
            <circle cx="262" cy="110" r="46" fill={C.gold} {...ol} />
            <path d="M226 110 L298 110 M262 74 L262 146" stroke={C.goldDeep} strokeWidth="5" />
            <circle cx="262" cy="60" r="10" fill={C.gold} {...ol} strokeWidth={2} />
          </g>
          <Arm sx={262} sy={272} a1={-150} a2={-20} fill={SK} thick={21} />
          {/* head */}
          <g transform={`rotate(${Math.sin(t * 0.7) * 2.5} 200 245)`}>
            <path d="M184 222 L184 258 L216 258 L216 222 Z" fill={SK} {...ol} />
            {/* ears */}
            {[136, 264].map((x) => <ellipse key={x} cx={x} cy="175" rx="16" ry="22" fill={FACE} {...ol} />)}
            <path d="M140 165 Q140 102 200 100 Q260 102 260 165 Q260 215 230 238 Q200 252 170 238 Q140 215 140 165 Z" fill={SK} {...ol} />
            {/* face mask + muzzle */}
            <path d="M156 160 Q156 128 200 128 Q244 128 244 160 Q246 196 228 214 Q200 236 172 214 Q154 196 156 160 Z" fill={FACE} {...ol} strokeWidth={2.4} />
            <path d="M166 196 Q200 186 234 196 Q236 232 200 240 Q164 232 166 196 Z" fill="#F0B27A" {...ol} strokeWidth={2.4} />
            <Eyes t={t} y={166} dx={22} o={0.7} />
            <path d="M162 150 Q178 142 190 150 M210 150 Q222 142 238 150" stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="192" cy="200" rx="4" ry="3" fill="#14121F" /><ellipse cx="208" cy="200" rx="4" ry="3" fill="#14121F" />
            <path d="M182 220 Q200 232 218 220" stroke="#8E1F2F" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* crown + tilak */}
            <path d="M150 122 Q152 86 168 72 L178 96 L200 58 L222 96 L232 72 Q248 86 250 122 Q200 108 150 122 Z" fill={C.gold} {...ol} />
            <circle cx="200" cy="92" r="8" fill="#D62839" {...ol} strokeWidth={1.8} />
            <path d="M200 130 L200 150" stroke="#D62839" strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
};

// ---------------- Ganesha ----------------
export const Ganesha: React.FC<{ t: number; glow?: number }> = ({ t, glow = 1 }) => {
  const SK = "#F4A9A0", SH = "#C9756C";
  const b = Math.sin(t * 2) * 3;
  const trunk = Math.sin(t * 1.6) * 8;
  return (
    <svg viewBox="0 0 400 820" width="100%" height="100%" style={{ overflow: "visible" }}>
      <Halo t={t} glow={glow} cy={185} />
      <g transform={`translate(${Math.sin(t * 0.8) * 2} 0)`}>
        <Lower cloth="#FFC93C" skin={SK} pattern={<path d="M130 740 L270 740" stroke="#D62839" strokeWidth="14" />} />
        <g transform={`translate(0 ${-b * 0.35})`}>
          <Arm sx={136} sy={280} a1={20} a2={-40} fill={SK} thick={20}>
            {/* modak bowl */}
            <ellipse cx="0" cy="18" rx="30" ry="12" fill={C.gold} {...ol} strokeWidth={2} />
            {[-14, 0, 14].map((x) => <path key={x} d={`M${x - 9} 14 Q${x} -8 ${x + 9} 14 Z`} fill="#FFF3D6" {...ol} strokeWidth={1.6} />)}
          </Arm>
          {/* round belly */}
          <path d="M126 262 Q200 236 274 262 Q306 370 272 452 Q200 476 128 452 Q94 370 126 262 Z" fill={SK} {...ol} />
          <path d="M234 262 Q290 300 272 452 Q256 460 244 462 Q276 360 234 262 Z" fill={SH} opacity=".35" />
          <path d="M120 430 Q200 456 280 430 L282 454 Q200 480 118 454 Z" fill="#D62839" {...ol} strokeWidth={2.4} />
          {/* sacred thread (snake belt) */}
          <path d="M150 270 Q220 350 268 440" stroke="#2E8B57" strokeWidth="6" fill="none" />
          <Arm sx={264} sy={280} a1={-28 + Math.sin(t * 1.4) * 3} a2={-125} fill={SK} thick={20} />
          {/* head */}
          <g transform={`rotate(${Math.sin(t * 0.7) * 2} 200 250)`}>
            {/* big ears flapping */}
            {[1, -1].map((s) => (
              <path key={s} transform={`rotate(${s * Math.sin(t * 2.2) * 5} ${200 - s * 50} 160)`}
                d={`M${200 - s * 50} 130 Q${200 - s * 140} 110 ${200 - s * 130} 210 Q${200 - s * 100} 250 ${200 - s * 52} 220 Z`} fill={SK} {...ol} />
            ))}
            <ellipse cx="200" cy="165" rx="62" ry="66" fill={SK} {...ol} />
            {/* trunk curling */}
            <path d={`M190 190 Q186 250 ${200 + trunk} 290 Q${226 + trunk} 312 ${238 + trunk} 290`} stroke={SK} strokeWidth="30" fill="none" strokeLinecap="round" />
            <path d={`M190 190 Q186 250 ${200 + trunk} 290 Q${226 + trunk} 312 ${238 + trunk} 290`} stroke={INK} strokeWidth="36" fill="none" strokeLinecap="round" opacity=".18" />
            {[215, 235, 255].map((y) => <path key={y} d={`M${178 + (y - 215) * 0.2} ${y} q14 4 26 0`} stroke={SH} strokeWidth="3" fill="none" />)}
            {/* one tusk */}
            <path d="M222 205 Q246 220 240 240 Q232 226 216 220 Z" fill="#FFFDF5" {...ol} strokeWidth={2} />
            <Eyes t={t} y={160} dx={28} o={1.4} />
            <path d="M158 142 Q172 134 186 142 M214 142 Q228 134 242 142" stroke="#14121F" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* crown + tilak */}
            <path d="M150 118 Q152 74 170 58 L182 86 L200 40 L218 86 L230 58 Q248 74 250 118 Q200 100 150 118 Z" fill={C.gold} {...ol} />
            <circle cx="200" cy="80" r="9" fill="#D62839" {...ol} strokeWidth={1.8} />
            <path d="M190 120 Q200 140 210 120" stroke="#D62839" strokeWidth="5" fill="none" />
          </g>
        </g>
      </g>
    </svg>
  );
};
