// Flat Indian folk-art characters and sets, drawn as layered SVG rigs.
// Every character takes `t` (seconds) and animates its own idle: breath, blink, sway.
import React from "react";

export const C = {
  saffron: "#F28C28", gold: "#F6C453", goldDeep: "#C98B1E", maroon: "#7A1F2B", maroonDeep: "#4A0F18",
  cream: "#FFF3D6", night: "#141A3A", nightDeep: "#0A0E24", krishna: "#3B6FD8", krishnaShade: "#2A55B3",
  skin: "#E7A97A", skinShade: "#C98760", yellow: "#FFD23F", green: "#2E8B57", white: "#FFFDF5",
};

const blink = (t: number, offset = 0) => {
  const p = (t + offset) % 4.2;
  return p > 4.05 ? 0.1 : 1; // eyes close briefly every ~4s
};

// ---------- Krishna ----------
export const Krishna: React.FC<{ t: number; pose?: "flute" | "bless" | "wave"; glow?: number }> = ({ t, pose = "bless", glow = 1 }) => {
  const breath = Math.sin(t * 2) * 4;
  const sway = Math.sin(t * 0.9) * 2;
  const eye = blink(t);
  const arm = pose === "wave" ? Math.sin(t * 6) * 14 : pose === "bless" ? Math.sin(t * 1.5) * 3 : 0;
  return (
    <svg viewBox="0 0 400 760" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="kHalo">
          <stop offset="0" stopColor="#FFF6C8" stopOpacity={0.95 * glow} />
          <stop offset="0.45" stopColor={C.gold} stopOpacity={0.55 * glow} />
          <stop offset="1" stopColor={C.saffron} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kSkin" x1="0" x2="1">
          <stop offset="0" stopColor={C.krishna} /><stop offset="1" stopColor={C.krishnaShade} />
        </linearGradient>
        <linearGradient id="kDhoti" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={C.yellow} /><stop offset="1" stopColor="#F2A71B" />
        </linearGradient>
      </defs>
      {/* halo */}
      <circle cx="200" cy="170" r={150 + Math.sin(t * 2) * 8} fill="url(#kHalo)" />
      {[...Array(24)].map((_, i) => (
        <rect key={i} x="198" y="10" width="4" height="40" rx="2" fill={C.gold} opacity={0.5 * glow}
          transform={`rotate(${i * 15 + t * 10} 200 170)`} />
      ))}
      <g transform={`translate(${sway} ${breath * 0.3})`}>
        {/* dhoti / legs */}
        <path d="M130 430 Q120 600 140 700 L190 700 L200 520 L210 700 L260 700 Q280 600 270 430 Z" fill="url(#kDhoti)" />
        <path d="M150 470 Q200 500 250 470" stroke={C.goldDeep} strokeWidth="6" fill="none" />
        <path d="M145 560 Q200 590 255 560" stroke={C.goldDeep} strokeWidth="4" fill="none" opacity=".7" />
        {/* feet */}
        <ellipse cx="160" cy="708" rx="30" ry="12" fill="url(#kSkin)" />
        <ellipse cx="240" cy="708" rx="30" ry="12" fill="url(#kSkin)" />
        {/* torso */}
        <g transform={`translate(0 ${-breath * 0.4})`}>
          <path d="M135 260 Q200 235 265 260 L275 440 Q200 460 125 440 Z" fill="url(#kSkin)" />
          {/* sash */}
          <path d="M140 270 Q210 330 265 430" stroke={C.saffron} strokeWidth="26" fill="none" strokeLinecap="round" />
          {/* necklace / vaijayanti mala */}
          <path d="M150 268 Q200 360 250 268" stroke={C.gold} strokeWidth="7" fill="none" />
          {[...Array(9)].map((_, i) => {
            const a = i / 8;
            const x = 150 + a * 100, y = 268 + Math.sin(a * Math.PI) * 88;
            return <circle key={i} cx={x} cy={y} r="7" fill={i % 2 ? "#E5484D" : C.white} />;
          })}
          {/* left arm (static, holding flute or on hip) */}
          <path d="M140 275 Q95 360 120 430" stroke="url(#kSkin)" strokeWidth="34" fill="none" strokeLinecap="round" />
          <circle cx="120" cy="430" r="8" fill={C.gold} />
          {/* right arm rig: pivot at shoulder (262,275) */}
          <g transform={`rotate(${arm} 262 275)`}>
            {pose === "flute" ? (
              <>
                <path d="M262 275 Q300 300 250 330" stroke="url(#kSkin)" strokeWidth="32" fill="none" strokeLinecap="round" />
                <rect x="110" y="300" width="180" height="12" rx="6" fill="#8B5A2B" transform="rotate(-12 200 306)" />
              </>
            ) : (
              <>
                <path d="M262 275 Q320 330 300 250" stroke="url(#kSkin)" strokeWidth="32" fill="none" strokeLinecap="round" />
                {/* abhaya mudra palm */}
                <ellipse cx="302" cy="232" rx="20" ry="26" fill="url(#kSkin)" />
                <circle cx="302" cy="236" r="6" fill="#E5484D" opacity=".8" />
              </>
            )}
          </g>
          {/* head */}
          <g transform={`rotate(${Math.sin(t * 0.7) * 3} 200 230)`}>
            <rect x="185" y="205" width="30" height="40" fill="url(#kSkin)" />
            <ellipse cx="200" cy="170" rx="52" ry="60" fill="url(#kSkin)" />
            {/* hair */}
            <path d="M148 165 Q150 100 200 98 Q250 100 252 165 Q240 130 200 128 Q160 130 148 165 Z" fill="#1B1B2F" />
            <path d="M148 165 Q135 220 150 250" stroke="#1B1B2F" strokeWidth="14" fill="none" strokeLinecap="round" />
            <path d="M252 165 Q265 220 250 250" stroke="#1B1B2F" strokeWidth="14" fill="none" strokeLinecap="round" />
            {/* crown (mukut) */}
            <path d="M152 118 L160 70 L180 95 L200 55 L220 95 L240 70 L248 118 Z" fill={C.gold} stroke={C.goldDeep} strokeWidth="4" />
            <circle cx="200" cy="96" r="9" fill="#E5484D" />
            {/* peacock feather */}
            <g transform={`rotate(${12 + Math.sin(t * 1.3) * 4} 225 70)`}>
              <path d="M225 75 Q240 20 232 -20" stroke={C.green} strokeWidth="4" fill="none" />
              <ellipse cx="233" cy="-15" rx="16" ry="24" fill={C.green} />
              <ellipse cx="233" cy="-12" rx="9" ry="14" fill="#1E90A8" />
              <ellipse cx="233" cy="-10" rx="4" ry="6" fill="#0B2B5A" />
            </g>
            {/* tilak */}
            <path d="M200 125 L194 150 L206 150 Z" fill={C.yellow} />
            <path d="M200 133 L200 150" stroke="#E5484D" strokeWidth="3" />
            {/* eyes */}
            <g transform={`translate(0 168) scale(1 ${eye}) translate(0 -168)`}>
              <path d="M170 168 Q180 160 190 168 Q180 174 170 168 Z" fill={C.white} />
              <path d="M210 168 Q220 160 230 168 Q220 174 210 168 Z" fill={C.white} />
              <circle cx="181" cy="168" r="4" fill="#1B1B2F" />
              <circle cx="221" cy="168" r="4" fill="#1B1B2F" />
            </g>
            <path d="M166 158 Q180 150 192 157" stroke="#1B1B2F" strokeWidth="3" fill="none" />
            <path d="M208 157 Q220 150 234 158" stroke="#1B1B2F" strokeWidth="3" fill="none" />
            {/* serene smile */}
            <path d="M186 200 Q200 210 214 200" stroke="#7A1F2B" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* earrings */}
            <circle cx="148" cy="190" r="8" fill={C.gold} />
            <circle cx="252" cy="190" r="8" fill={C.gold} />
          </g>
        </g>
      </g>
    </svg>
  );
};

// ---------- Arjun (warrior, can tremble) ----------
export const Arjun: React.FC<{ t: number; fear?: number }> = ({ t, fear = 0 }) => {
  const shake = fear * Math.sin(t * 40) * 3;
  const eye = blink(t, 1.3);
  return (
    <svg viewBox="0 0 400 760" width="100%" height="100%" style={{ overflow: "visible" }}>
      <g transform={`translate(${shake} ${Math.sin(t * 2) * 2})`}>
        <path d="M140 430 Q130 600 150 700 L195 700 L200 520 L205 700 L250 700 Q270 600 260 430 Z" fill={C.cream} />
        <path d="M140 470 L260 470" stroke={C.maroon} strokeWidth="10" />
        {/* armor torso */}
        <path d="M130 260 Q200 240 270 260 L268 440 Q200 455 132 440 Z" fill={C.skin} />
        <path d="M140 270 L260 270 L250 420 L150 420 Z" fill={C.maroon} />
        <path d="M150 300 L250 300 M152 340 L248 340 M154 380 L246 380" stroke={C.gold} strokeWidth="6" />
        {/* drooping bow arm */}
        <g transform={`rotate(${20 + fear * 10} 140 275)`}>
          <path d="M140 275 Q110 360 125 440" stroke={C.skin} strokeWidth="32" fill="none" strokeLinecap="round" />
          <path d="M110 300 Q60 450 115 620" stroke="#8B5A2B" strokeWidth="9" fill="none" />
          <path d="M110 300 L115 620" stroke={C.cream} strokeWidth="2" />
        </g>
        {/* hand on head in despair when afraid */}
        <path d={fear > 0.5 ? "M262 275 Q320 230 250 160" : "M262 275 Q300 360 275 430"} stroke={C.skin} strokeWidth="32" fill="none" strokeLinecap="round" />
        {/* head */}
        <rect x="185" y="205" width="30" height="40" fill={C.skinShade} />
        <ellipse cx="200" cy="170" rx="50" ry="58" fill={C.skin} />
        <path d="M150 160 Q155 105 200 102 Q245 105 250 160 Q235 130 200 130 Q165 130 150 160 Z" fill="#1B1B2F" />
        <path d="M156 118 L200 70 L244 118 Z" fill={C.gold} stroke={C.goldDeep} strokeWidth="4" />
        <path d="M200 125 L200 148" stroke="#E5484D" strokeWidth="5" />
        <g transform={`translate(0 170) scale(1 ${eye}) translate(0 -170)`}>
          <ellipse cx="180" cy="170" rx="9" ry={6 + fear * 3} fill={C.white} />
          <ellipse cx="220" cy="170" rx="9" ry={6 + fear * 3} fill={C.white} />
          <circle cx="180" cy="171" r="4" fill="#1B1B2F" />
          <circle cx="220" cy="171" r="4" fill="#1B1B2F" />
        </g>
        {/* worried brows + mouth */}
        <path d="M166 152 L192 158" stroke="#1B1B2F" strokeWidth="4" />
        <path d="M234 152 L208 158" stroke="#1B1B2F" strokeWidth="4" />
        <path d={fear > 0.5 ? "M186 205 Q200 195 214 205" : "M186 200 Q200 208 214 200"} stroke={C.maroon} strokeWidth="4" fill="none" />
        {fear > 0.5 && <path d="M235 150 Q240 165 236 175" stroke="#9BD4F5" strokeWidth="5" fill="none" />}
        <path d="M140 160 Q130 120 150 112" stroke="#1B1B2F" strokeWidth="10" fill="none" />
      </g>
    </svg>
  );
};

// ---------- Devotee (sleeping / sitting with diya) ----------
export const Devotee: React.FC<{ t: number; mode: "sleep" | "pray" }> = ({ t, mode }) => {
  const breath = Math.sin(t * 1.6) * 3;
  if (mode === "sleep")
    return (
      <svg viewBox="0 0 600 300" width="100%" height="100%" style={{ overflow: "visible" }}>
        <rect x="40" y="170" width="520" height="40" rx="10" fill="#6B3E26" />
        <rect x="60" y="210" width="20" height="60" fill="#4E2C1A" /><rect x="520" y="210" width="20" height="60" fill="#4E2C1A" />
        <rect x="60" y="140" width="480" height="40" rx="18" fill={C.white} />
        <ellipse cx="120" cy="140" rx="55" ry="26" fill={C.cream} />
        <circle cx="125" cy="118" r="30" fill={C.skin} />
        <path d="M100 108 Q125 82 152 106" fill="#1B1B2F" />
        <path d="M118 120 Q124 124 130 120" stroke="#1B1B2F" strokeWidth="3" fill="none" />
        <path d={`M160 ${120 - breath} Q350 ${100 - breath} 530 ${135 - breath * 0.3} L530 160 L160 160 Z`} fill={C.maroon} />
        {[0, 1, 2].map((i) => {
          const p = ((t * 0.6 + i / 3) % 1);
          return <text key={i} x={150 + p * 60} y={90 - p * 90} fontSize={26 + p * 18} fill={C.cream} opacity={1 - p} fontFamily="sans-serif" fontWeight="700">z</text>;
        })}
      </svg>
    );
  return (
    <svg viewBox="0 0 400 500" width="100%" height="100%" style={{ overflow: "visible" }}>
      <ellipse cx="200" cy="440" rx="150" ry="36" fill={C.maroonDeep} opacity=".6" />
      <path d="M80 430 Q200 340 320 430 Z" fill={C.cream} />
      <g transform={`translate(0 ${-breath})`}>
        <path d="M140 240 Q200 220 260 240 L270 400 Q200 420 130 400 Z" fill={C.saffron} />
        <path d="M150 270 Q200 330 200 330 Q200 330 250 270" stroke={C.skin} strokeWidth="26" fill="none" strokeLinecap="round" />
        <path d="M188 300 L200 262 L212 300 Z" fill={C.skin} />
        <circle cx="200" cy="170" r="48" fill={C.skin} />
        <path d="M152 165 Q160 115 200 112 Q240 115 248 165 Q235 140 200 138 Q165 140 152 165 Z" fill="#1B1B2F" />
        <path d="M178 172 Q186 178 194 172 M206 172 Q214 178 222 172" stroke="#1B1B2F" strokeWidth="3" fill="none" />
        <path d="M190 195 Q200 202 210 195" stroke={C.maroon} strokeWidth="3" fill="none" />
        <circle cx="200" cy="140" r="5" fill="#E5484D" />
      </g>
    </svg>
  );
};

// ---------- props & sets ----------
export const Diya: React.FC<{ t: number; size?: number }> = ({ t, size = 1 }) => {
  const f = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.06;
  return (
    <svg viewBox="0 0 200 200" width={200 * size} height={200 * size} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="flameGlow"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".9" /><stop offset="1" stopColor={C.saffron} stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="100" cy="80" r={80 * f} fill="url(#flameGlow)" />
      <g transform={`translate(100 120) scale(${1 / f} ${f}) translate(-100 -120)`}>
        <path d="M100 40 Q125 90 100 120 Q75 90 100 40 Z" fill="#FFB627" />
        <path d="M100 70 Q112 98 100 118 Q88 98 100 70 Z" fill="#FFF3C4" />
      </g>
      <path d="M40 120 Q100 180 160 120 Z" fill="#B5542C" />
      <path d="M40 120 L160 120" stroke={C.gold} strokeWidth="5" />
    </svg>
  );
};

export const Sunburst: React.FC<{ t: number; a: string; b: string; rays?: number }> = ({ t, a, b, rays = 28 }) => (
  <svg viewBox="-540 -960 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
    <rect x="-540" y="-960" width="1080" height="1920" fill={a} />
    <g transform={`translate(0 -150) rotate(${t * 4})`}>
      {[...Array(rays)].map((_, i) => (
        <path key={i} d="M0 0 L-90 -2000 L90 -2000 Z" fill={b} opacity=".35" transform={`rotate(${(i * 360) / rays})`} />
      ))}
    </g>
    <radialGradient id="vign"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient>
    <rect x="-540" y="-960" width="1080" height="1920" fill="url(#vign)" />
  </svg>
);

export const NightSky: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.nightDeep} /><stop offset="1" stopColor="#2B2266" /></linearGradient>
      <radialGradient id="moonGlow"><stop offset="0" stopColor="#FFF6D8" stopOpacity=".8" /><stop offset="1" stopColor="#FFF6D8" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#sky)" />
    {[...Array(60)].map((_, i) => {
      const x = (i * 197) % 1080, y = (i * 331) % 1100;
      return <circle key={i} cx={x} cy={y} r={(i % 3) + 1} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />;
    })}
    <circle cx="820" cy="380" r="220" fill="url(#moonGlow)" />
    <circle cx="820" cy="380" r="90" fill="#FFF3CF" />
    <circle cx="790" cy="360" r="14" fill="#EADBB0" /><circle cx="845" cy="410" r="10" fill="#EADBB0" />
  </svg>
);

export const Battlefield: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="dusk" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#3A1036" /><stop offset=".45" stopColor="#C4452D" /><stop offset=".7" stopColor="#F2A541" /><stop offset="1" stopColor="#7A3B1E" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#dusk)" />
    <circle cx="540" cy="1050" r="200" fill="#FFD27A" opacity=".85" />
    {/* distant armies: rows of spears and flags */}
    {[0, 1].map((row) => (
      <g key={row} opacity={0.5 + row * 0.25}>
        {[...Array(22)].map((_, i) => {
          const x = i * 52 + (row ? 26 : 0), base = 1180 + row * 70;
          return (
            <g key={i}>
              <line x1={x} y1={base} x2={x + 6} y2={base - 160} stroke="#2A0E0E" strokeWidth="4" />
              {i % 4 === 0 && <path d={`M${x + 6} ${base - 160} L${x + 50 + Math.sin(t * 4 + i) * 8} ${base - 145} L${x + 6} ${base - 130} Z`} fill={i % 8 ? C.saffron : C.maroon} />}
            </g>
          );
        })}
      </g>
    ))}
    <path d="M0 1300 Q540 1230 1080 1300 L1080 1920 L0 1920 Z" fill="#5A2A14" />
    {/* drifting dust */}
    {[...Array(14)].map((_, i) => (
      <circle key={i} cx={(i * 173 + t * 40 * ((i % 3) + 1)) % 1180 - 50} cy={1320 + (i * 61) % 400} r={30 + (i % 4) * 14} fill="#C9895A" opacity=".18" />
    ))}
  </svg>
);

export const Chariot: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 600 420" width="100%" height="100%" style={{ overflow: "visible" }}>
    <path d="M60 160 L540 160 L500 300 L100 300 Z" fill={C.goldDeep} stroke={C.maroonDeep} strokeWidth="6" />
    <path d="M90 190 L510 190" stroke={C.gold} strokeWidth="8" />
    <line x1="470" y1="160" x2="470" y2="-120" stroke="#5A2A14" strokeWidth="10" />
    {/* Hanuman flag (kapidhvaja) */}
    <path d={`M470 -120 L${600 + Math.sin(t * 5) * 14} -90 L470 -50 Z`} fill={C.saffron} />
    {[160, 440].map((cx) => (
      <g key={cx} transform={`rotate(${t * 40} ${cx} 320)`}>
        <circle cx={cx} cy="320" r="90" fill="none" stroke="#5A2A14" strokeWidth="16" />
        {[...Array(8)].map((_, i) => <line key={i} x1={cx} y1="320" x2={cx} y2="235" stroke="#5A2A14" strokeWidth="8" transform={`rotate(${i * 45} ${cx} 320)`} />)}
        <circle cx={cx} cy="320" r="16" fill={C.gold} />
      </g>
    ))}
  </svg>
);

export const Lotus: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 400 200" width="100%" height="100%" style={{ overflow: "visible" }}>
    {[-60, -30, 0, 30, 60].map((r, i) => (
      <path key={i} d="M200 180 Q150 90 200 20 Q250 90 200 180 Z" fill={i % 2 ? "#F7A1B5" : "#F48FB1"} stroke="#D46A8A" strokeWidth="3"
        transform={`rotate(${r * (0.95 + Math.sin(t * 1.2) * 0.05)} 200 180)`} />
    ))}
  </svg>
);
