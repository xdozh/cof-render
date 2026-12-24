// Folk-theatre sets: draped curtains, rangoli floor, marigold toran, temple arch. 1080x1920 space.
import React from "react";
import { C } from "./art";

const INK = "#2B1408";

export const Toran: React.FC<{ t: number; y?: number }> = ({ t, y = 0 }) => (
  <svg viewBox="0 0 1080 200" style={{ position: "absolute", left: 0, top: y, width: 1080, height: 200 }}>
    <path d="M0 30 Q540 90 1080 30" stroke="#5A2A14" strokeWidth="6" fill="none" />
    {[...Array(19)].map((_, i) => {
      const x = 30 + i * 57, yy = 30 + Math.sin((x / 1080) * Math.PI) * 60;
      const sw = Math.sin(t * 1.5 + i) * 3;
      return (
        <g key={i} transform={`rotate(${sw} ${x} ${yy})`}>
          {[0, 1, 2].map((k) => <circle key={k} cx={x} cy={yy + 18 + k * 22} r="12" fill={k % 2 ? "#FF8A00" : "#FFB703"} stroke="#C2570C" strokeWidth="2" />)}
          {i % 2 === 0 && <path d={`M${x - 14} ${yy + 4} Q${x} ${yy + 40} ${x + 14} ${yy + 4} Z`} fill="#2E8B57" stroke={INK} strokeWidth="2" />}
        </g>
      );
    })}
  </svg>
);

export const Curtains: React.FC<{ t: number }> = ({ t }) => {
  const s = Math.sin(t * 0.8) * 6;
  const drape = (x0: number, dir: 1 | -1) => (
    <g>
      <path d={`M${x0} 0 L${x0 + dir * 260} 0 Q${x0 + dir * (190 + s)} 700 ${x0 + dir * 120} 1500 L${x0} 1500 Z`} fill="#9B1B30" stroke={INK} strokeWidth="4" />
      {[60, 120, 180].map((o) => <path key={o} d={`M${x0 + dir * o} 0 Q${x0 + dir * (o - 30 + s)} 700 ${x0 + dir * (o * 0.45)} 1500`} stroke="#6E0F20" strokeWidth="10" fill="none" opacity=".6" />)}
      <path d={`M${x0 + dir * 225} 620 Q${x0 + dir * 150} 660 ${x0 + dir * 40} 640`} stroke={C.gold} strokeWidth="14" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {drape(0, 1)}
      {drape(1080, -1)}
      {/* pelmet with scallops */}
      <rect x="0" y="0" width="1080" height="90" fill="#7A1426" stroke={INK} strokeWidth="4" />
      {[...Array(12)].map((_, i) => <path key={i} d={`M${i * 90} 90 Q${i * 90 + 45} 150 ${i * 90 + 90} 90 Z`} fill="#7A1426" stroke={INK} strokeWidth="3" />)}
      {[...Array(12)].map((_, i) => <circle key={i} cx={i * 90 + 45} cy="128" r="7" fill={C.gold} />)}
    </svg>
  );
};

export const RangoliFloor: React.FC<{ t: number; y?: number }> = ({ t, y = 1500 }) => (
  <svg viewBox="0 0 1080 420" style={{ position: "absolute", left: 0, top: y, width: 1080, height: 420 }}>
    <rect width="1080" height="420" fill="#6B3A1E" />
    <rect width="1080" height="14" fill="#4A2412" />
    <g transform="translate(540 150)">
      <ellipse rx="380" ry="110" fill="#8E1F2F" stroke={INK} strokeWidth="4" />
      <ellipse rx="320" ry="88" fill="none" stroke={C.gold} strokeWidth="6" strokeDasharray="18 12" />
      {[...Array(16)].map((_, i) => (
        <ellipse key={i} rx="60" ry="16" cx={Math.cos((i * Math.PI) / 8) * 210} cy={Math.sin((i * Math.PI) / 8) * 58}
          fill={i % 2 ? "#FFB703" : "#FF6B35"} transform={`rotate(${(i * 180) / 8} ${Math.cos((i * Math.PI) / 8) * 210} ${Math.sin((i * Math.PI) / 8) * 58})`} opacity=".9" />
      ))}
      <ellipse rx="110" ry="30" fill={C.gold} stroke={INK} strokeWidth="3" />
      <ellipse rx="60" ry="16" fill="#D62839" />
      {[...Array(8)].map((_, i) => {
        const a = (i * Math.PI) / 4 + t * 0.2;
        return <circle key={i} cx={Math.cos(a) * 150} cy={Math.sin(a) * 40} r="7" fill="#FFF3D6" />;
      })}
    </g>
    {/* diyas along the front edge */}
    {[110, 330, 750, 970].map((x, i) => {
      const f = 1 + Math.sin(t * 12 + i) * 0.1;
      return (
        <g key={x} transform={`translate(${x} 330)`}>
          <circle r={38 * f} fill="#FFD27A" opacity=".25" />
          <path d={`M0 -36 Q12 -14 0 -2 Q-12 -14 0 -36 Z`} fill="#FFB627" transform={`scale(1 ${f})`} />
          <path d="M-26 0 Q0 26 26 0 Z" fill="#B5542C" stroke={INK} strokeWidth="2.5" />
        </g>
      );
    })}
  </svg>
);

export const TempleArch: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="archIn" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE7A8" /><stop offset="1" stopColor="#F2A541" /></linearGradient>
    </defs>
    {/* pillars */}
    {[90, 990].map((x) => (
      <g key={x}>
        <rect x={x - 55} y="420" width="110" height="1100" fill="#E8B04B" stroke={INK} strokeWidth="4" />
        <rect x={x - 40} y="420" width="20" height="1100" fill="#C98B1E" opacity=".6" />
        {[480, 900, 1440].map((y) => <rect key={y} x={x - 70} y={y} width="140" height="36" rx="6" fill={C.gold} stroke={INK} strokeWidth="3" />)}
      </g>
    ))}
    {/* cusped arch */}
    <path d="M90 520 Q90 200 540 160 Q990 200 990 520 L940 520 Q930 260 540 230 Q150 260 140 520 Z" fill="#E8B04B" stroke={INK} strokeWidth="4" />
    {[...Array(9)].map((_, i) => {
      const a = Math.PI * (0.08 + (i / 8) * 0.84);
      const x = 540 - Math.cos(a) * 400, y = 520 - Math.sin(a) * 290;
      return <circle key={i} cx={x} cy={y} r="16" fill="#D62839" stroke={C.gold} strokeWidth="4" />;
    })}
    {/* shikhara kalash on top */}
    <path d="M500 160 Q540 60 580 160 Z" fill={C.gold} stroke={INK} strokeWidth="3" />
    <path d={`M540 70 L540 20 L${590 + Math.sin(t * 4) * 10} 38 L540 52`} fill={C.saffron} stroke={INK} strokeWidth="2" />
  </svg>
);
