import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadTiro } from "@remotion/google-fonts/TiroDevanagariHindi";
import { loadFont as loadMukta } from "@remotion/google-fonts/Mukta";
import { KrishnaV2 } from "./krishna";
import { Shiva, Hanuman, Ganesha } from "./deities";
import { Curtains, RangoliFloor, Toran, TempleArch } from "./sets";
import { SCENES2 } from "./scenes2";
import { CastLayer, KNOWN } from "./cast";
const ACTIONS = new Set("stand sit pray meditate walk run fly lift fight dance sleep cry bless give embrace".split(" "));
import { C, Arjun, Devotee, Diya, Sunburst, NightSky, Battlefield, Chariot, Lotus } from "./art";

const poppins = loadPoppins("normal", { weights: ["700", "800"] }).fontFamily;
const tiro = loadTiro().fontFamily;
const mukta = loadMukta("normal", { weights: ["700", "800"] }).fontFamily;

type Word = { w: string; start: number; end: number };
export type Line = { deity?: string; deity_set?: boolean; point?: number | null; cta?: string | null; cast?: string[] | null; props?: string[] | null; action?: string | null; time?: string | null; camera?: string | null; scene: string; header: string; caption: string; devanagari?: string; highlight: string[]; start: number; end: number; words: Word[] };
export type ShortProps = { total: number; audio: string | null; lines: Line[] };

const LEAD = 1.0; // seconds of intro (bell + whoosh) before narration

// ---------- shared overlays ----------
const Particles: React.FC<{ t: number; color?: string }> = ({ t, color = C.gold }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    {[...Array(26)].map((_, i) => {
      const x = (i * 211) % 1080 + Math.sin(t + i) * 20;
      const y = 1920 - ((t * (30 + (i % 5) * 12) + i * 137) % 2000);
      return <circle key={i} cx={x} cy={y} r={2 + (i % 4)} fill={color} opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 2 + i))} />;
    })}
  </svg>
);

const Header: React.FC<{ text: string; local: number }> = ({ text, local }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.round(local * fps), fps, config: { damping: 14 } });
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${(1 - s) * -60}px)`, opacity: s }}>
      <div style={{ position: "relative", padding: "18px 56px", background: `linear-gradient(180deg, ${C.maroon}, ${C.maroonDeep})`, border: `5px solid ${C.gold}`, borderRadius: 14, boxShadow: "0 10px 30px rgba(0,0,0,.45)" }}>
        <div style={{ position: "absolute", inset: 6, border: `2px solid ${C.gold}`, borderRadius: 9, opacity: 0.6 }} />
        <span style={{ fontFamily: mukta, fontWeight: 800, fontSize: 58, color: C.cream, letterSpacing: 1 }}>{text}</span>
      </div>
    </div>
  );
};

// 2-4 word chunks, current word pops, highlighted words in yellow
const Captions: React.FC<{ line: Line; t: number }> = ({ line, t }) => {
  const words = line.words ?? [];
  if (!words.length) return null; // e.g. shloka half-line with no transliteration in the dataset
  const chunks: Word[][] = [];
  for (let i = 0; i < words.length; ) {
    const n = words.length - i <= 4 ? words.length - i : 3;
    chunks.push(words.slice(i, i + n));
    i += n;
  }
  const chunk = chunks.find((c) => t < c[c.length - 1].end + 0.05) ?? chunks[chunks.length - 1];
  const hi = (w: string) => line.highlight.some((h) => h.split(" ").some((p) => w.replace(/[^\p{L}]/gu, "").toLowerCase() === p.toLowerCase()));
  return (
    <div style={{ position: "absolute", bottom: 360, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {chunk.map((w, i) => {
        const active = t >= w.start;
        const pop = active ? interpolate(t - w.start, [0, 0.12, 0.25], [0.6, 1.12, 1], { extrapolateRight: "clamp" }) : 0.6;
        const h = hi(w.w);
        return (
          <span key={i} style={{
            fontFamily: poppins, fontWeight: 800, fontSize: 82, lineHeight: 1.15, color: h ? C.yellow : C.white,
            opacity: active ? 1 : 0.0, transform: `scale(${pop})`, display: "inline-block",
            textShadow: "0 0 2px #000, 0 6px 0 rgba(0,0,0,.55), 0 0 24px rgba(0,0,0,.6)", WebkitTextStroke: "3px rgba(40,10,10,.9)", paintOrder: "stroke fill",
          }}>{w.w}</span>
        );
      })}
    </div>
  );
};

const Stage: React.FC<{ children: React.ReactNode; local: number; dur: number; camera?: string | null }> = ({ children, local, dur: rawDur, camera }) => {
  const dur = Math.max(rawDur, 0.8); // very short lines would make the fade range non-monotonic
  // gentle push-in over the scene, crossfade at edges
  const fade = interpolate(local, [0, 0.35, dur - 0.25, dur + 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p = interpolate(local, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cam: Record<string, string> = {
    wide: `scale(${1 + p * 0.02})`,
    close: `scale(${1.32 + p * 0.05})`,
    pan_left: `scale(1.18) translateX(${60 - p * 120}px)`,
    pan_right: `scale(1.18) translateX(${-60 + p * 120}px)`,
    zoom_in: `scale(${1 + p * 0.22})`,
    zoom_out: `scale(${1.25 - p * 0.22})`,
  };
  const xf = cam[camera ?? ""] ?? `scale(${1 + p * 0.06})`;
  return <AbsoluteFill style={{ opacity: fade, transform: xf, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

const place = (x: number, y: number, w: number, h: number, extra: React.CSSProperties = {}): React.CSSProperties =>
  ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

const enter = (local: number, delay = 0, fps = 30) => spring({ frame: Math.max(0, Math.round((local - delay) * fps)), fps, config: { damping: 12, mass: 0.8 } });

// main figure for deity scenes; non-Krishna deities ignore pose
const Deity: React.FC<{ d?: string; t: number; pose?: "flute" | "bless" | "wave"; glow?: number }> = ({ d, ...p }) =>
  d === "shiva" ? <Shiva {...p} /> : d === "hanuman" ? <Hanuman {...p} /> : d === "ganesha" ? <Ganesha {...p} /> : <KrishnaV2 {...p} />;

// ---------- composed scenes (v2 places + v3 cast/props/action/time) ----------
const TINT: Record<string, string> = {
  dawn: "linear-gradient(180deg, rgba(255,150,170,.35), rgba(255,200,140,.15))",
  dusk: "linear-gradient(180deg, rgba(120,40,140,.45), rgba(255,120,40,.3))",
  night: "linear-gradient(180deg, rgba(20,30,110,.7), rgba(40,40,110,.5))",
  day: "linear-gradient(180deg, rgba(255,255,255,.12), rgba(255,255,255,0))",
};
const Composed: React.FC<{ line: Line; local: number; t: number }> = ({ line, local, t }) => {
  const def = SCENES2[line.scene] ?? SCENES2.temple; // unknown scene names fall back to the temple
  const deity = line.deity ?? "krishna";
  const resolve = (c: string) => (c === "D" ? deity : c.startsWith("D:") ? (line.deity_set ? deity : c.slice(2)) : c);
  const defCast = def.cast.map(resolve);
  const given = (Array.isArray(line.cast) ? line.cast : []).map((c) => resolve(String(c))).filter((c) => KNOWN.has(c));
  const cast = given.length ? given : defCast; // unknown-only casts fall back to the scene's default
  const spec = {
    cast,
    // the scene's default action (e.g. ocean=fly) only applies when its default focus is still the focus
    action: (line.action && ACTIONS.has(line.action) ? line.action : null) ?? (cast[0] === defCast[0] ? def.action : null) ?? "stand",
    props: Array.isArray(line.props) ? line.props.map(String) : def.props ?? [],
  };
  const bp = { t, local, e: enter(local), d: deity, dev: line.devanagari, header: line.header, fonts: { poppins, tiro } };
  const Bg = def.bg, Fg = def.fg;
  return (
    <>
      <Bg {...bp} />
      {line.time && TINT[line.time] && <AbsoluteFill style={{ background: TINT[line.time], mixBlendMode: "multiply" }} />}
      <CastLayer t={t} local={local} spec={spec} ground={def.ground} scale={def.scale} silhouette={def.silhouette} />
      {Fg && <Fg {...bp} />}
      {line.time === "night" && <AbsoluteFill style={{ background: "rgba(10,15,60,.18)", zIndex: 50 }} />}
      {line.time === "dusk" && <AbsoluteFill style={{ background: "rgba(255,110,40,.10)", zIndex: 50 }} />}
    </>
  );
};

const PointBadge: React.FC<{ n: number; local: number; t: number }> = ({ n, local, t }) => {
  const s = enter(local, 0.1);
  return (
    <div style={place(390, 290, 300, 300, { transform: `scale(${s}) rotate(${(1 - s) * -30}deg)` })}>
      <svg viewBox="0 0 300 300" width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`rotate(${t * 20} 150 150)`}>{[...Array(16)].map((_, i) => <path key={i} d="M150 150 L140 -10 L160 -10 Z" fill={C.yellow} opacity=".5" transform={`rotate(${i * 22.5} 150 150)`} />)}</g>
        <circle cx="150" cy="150" r="120" fill={C.maroon} stroke={C.gold} strokeWidth="12" />
        <circle cx="150" cy="150" r="98" fill="none" stroke={C.gold} strokeWidth="3" opacity=".7" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 190, color: C.cream, lineHeight: 1, textShadow: `0 0 30px ${C.gold}, 0 8px 0 ${C.maroonDeep}` }}>{n}</span>
      </div>
    </div>
  );
};
const SaveBadge: React.FC<{ local: number }> = ({ local }) => {
  const bounce = Math.abs(Math.sin(local * 4)) * 30 * Math.max(0.25, 1 - local / 3);
  return (
    <div style={place(740, 520, 260, 320, { transform: `translateY(${-bounce}px) scale(${enter(local)})`, filter: "drop-shadow(0 12px 10px rgba(0,0,0,.4))" })}>
      <svg viewBox="0 0 100 120" width="100%" height="100%"><path d="M15 5 H85 V115 L50 88 L15 115 Z" fill={C.gold} stroke={C.cream} strokeWidth="5" /><text x="50" y="62" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.maroonDeep} fontFamily={poppins}>SAVE</text></svg>
    </div>
  );
};
const ShareBadge: React.FC<{ local: number; t: number }> = ({ local, t }) => (
  <div style={place(780, 520, 220, 220, { transform: `scale(${enter(local)}) rotate(${Math.sin(t * 3) * 8}deg)`, borderRadius: "50%", background: C.cream, border: `8px solid ${C.maroon}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 24px rgba(0,0,0,.4)" })}>
    <svg viewBox="0 0 100 100" width="120"><circle cx="72" cy="22" r="12" fill={C.maroon} /><circle cx="72" cy="78" r="12" fill={C.maroon} /><circle cx="26" cy="50" r="12" fill={C.maroon} /><path d="M72 22 L26 50 L72 78" stroke={C.maroon} strokeWidth="7" fill="none" /></svg>
  </div>
);
const Overlays: React.FC<{ line: Line; local: number; t: number }> = ({ line, local, t }) => {
  const legacy = /^(point[123]|save|share)$/.test(line.scene);
  if (legacy) return null;
  const n = Number(line.point);
  return (
    <>
      {[1, 2, 3].includes(n) && <PointBadge n={n} local={local} t={t} />}
      {line.cta === "save" && <SaveBadge local={local} />}
      {line.cta === "share" && <ShareBadge local={local} t={t} />}
    </>
  );
};

const LEGACY = new Set(["night", "battlefield", "krishna", "share", "save", "point1", "point2", "point3", "gitacard", "shloka", "ritual"]);
const v3 = (l: Line) => Array.isArray(l.cast) || Array.isArray(l.props) || !!l.action || !!l.time;

// ---------- scenes ----------
const Scene: React.FC<{ line: Line; local: number; t: number; idx: number }> = ({ line, local, t }) => {
  const e = enter(local);
  if (!LEGACY.has(line.scene) || (SCENES2[line.scene] && v3(line))) return <Composed line={line} local={local} t={t} />;
  switch (line.scene) {
    case "night":
      return (
        <>
          <NightSky t={t} />
          {/* window */}
          <div style={place(140, 420, 800, 760, { borderRadius: "400px 400px 0 0", border: `14px solid ${C.goldDeep}`, background: "rgba(255,255,255,.03)" })} />
          <div style={place(100, 1120, 880, 400)}><Devotee t={t} mode="sleep" /></div>
          {/* thought bubble with Krishna */}
          <div style={place(470, 560, 420, 420, { transform: `scale(${e})`, transformOrigin: "20% 100%" })}>
            <div style={{ position: "absolute", inset: 0, background: C.cream, borderRadius: "50%", boxShadow: `0 0 60px ${C.gold}` }} />
            <div style={place(60, 10, 300, 560)}><Deity d={line.deity} t={t} pose="bless" glow={0.6} /></div>
          </div>
          <div style={place(420, 1010, 50, 50, { background: C.cream, borderRadius: "50%", opacity: e })} />
          <div style={place(380, 1080, 30, 30, { background: C.cream, borderRadius: "50%", opacity: e })} />
        </>
      );
    case "battlefield":
      return (
        <>
          <Battlefield t={t} />
          <div style={place(140, 900, 800, 560)}><Chariot t={t} /></div>
          <div style={place(330, 560, 420, 800)}><Arjun t={t} fear={1} /></div>
        </>
      );
    case "krishna":
    case "share":
      return (
        <>
          <Sunburst t={t} a={C.saffron} b={C.gold} />
          <TempleArch t={t} />
          <Toran t={t} y={250} />
          <div style={place(240, 480, 600, 1140, { transform: `translateY(${(1 - e) * 200}px)` })}>
            <Deity d={line.deity} t={t} pose={line.scene === "share" ? "wave" : "bless"} />
          </div>
          {line.scene === "krishna" && [1, 2, 3].map((n, i) => {
            const s = enter(local, 0.6 + i * 0.5);
            return (
              <div key={n} style={place(130 + i * 300, 1130, 220, 220, { transform: `scale(${s})`, borderRadius: "50%", background: n === 3 ? C.maroon : C.cream, border: `8px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: n === 3 ? `0 0 50px ${C.yellow}` : "0 10px 20px rgba(0,0,0,.3)" })}>
                <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 130, color: n === 3 ? C.yellow : C.maroon }}>{n}</span>
              </div>
            );
          })}
          {line.scene === "share" && (
            <div style={place(780, 420, 200, 200, { transform: `scale(${e}) rotate(${Math.sin(t * 3) * 8}deg)`, borderRadius: "50%", background: C.cream, border: `8px solid ${C.maroon}`, display: "flex", alignItems: "center", justifyContent: "center" })}>
              <svg viewBox="0 0 100 100" width="110"><circle cx="72" cy="22" r="12" fill={C.maroon} /><circle cx="72" cy="78" r="12" fill={C.maroon} /><circle cx="26" cy="50" r="12" fill={C.maroon} /><path d="M72 22 L26 50 L72 78" stroke={C.maroon} strokeWidth="7" fill="none" /></svg>
            </div>
          )}
        </>
      );
    case "save": {
      const bounce = Math.abs(Math.sin(local * 4)) * 30 * Math.max(0, 1 - local / 3);
      return (
        <>
          <Sunburst t={t} a={C.maroonDeep} b={C.maroon} />
          <RangoliFloor t={t} />
          <Curtains t={t} />
          <div style={place(140, 640, 420, 800)}><Deity d={line.deity} t={t} pose="bless" glow={0.7} /></div>
          <div style={place(560, 720, 380, 460, { transform: `translateY(${-bounce}px) scale(${e})` })}>
            <svg viewBox="0 0 100 120" width="100%" height="100%"><path d="M15 5 H85 V115 L50 88 L15 115 Z" fill={C.gold} stroke={C.cream} strokeWidth="5" /><text x="50" y="62" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.maroonDeep} fontFamily={poppins}>SAVE</text></svg>
          </div>
        </>
      );
    }
    case "point1":
    case "point2":
    case "point3": {
      const n = line.scene.slice(-1);
      const third = n === "3";
      return (
        <>
          <Sunburst t={t} a={third ? C.maroonDeep : C.saffron} b={third ? C.goldDeep : C.gold} />
          <RangoliFloor t={t} />
          <Curtains t={t} />
          {third && <Particles t={t} color={C.yellow} />}
          <div style={place(80, 380, 920, 420, { display: "flex", alignItems: "center", justifyContent: "center" })}>
            <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 380, color: C.cream, transform: `scale(${e})`, display: "inline-block", textShadow: `0 0 40px ${C.gold}, 0 14px 0 ${C.maroon}` }}>{n}</span>
          </div>
          <div style={place(280, 760, 520, 980)}><Deity d={line.deity} t={t} pose={n === "1" ? "flute" : "bless"} glow={third ? 1.3 : 0.8} /></div>
        </>
      );
    }
    case "gitacard": {
      // "Part 12 · 1.12" title card for the daily Gita series
      const [part, ref] = (line.devanagari ?? "").split(" · ");
      return (
        <>
          <Sunburst t={t} a={C.maroonDeep} b={C.goldDeep} rays={36} />
          <TempleArch t={t} />
          <Particles t={t} />
          <div style={place(80, 560, 920, 700, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${e})` })}>
            <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 70, color: C.cream, letterSpacing: 8 }}>BHAGAVAD GITA</span>
            <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 210, color: C.yellow, lineHeight: 1.05, textShadow: `0 0 40px ${C.saffron}, 0 12px 0 ${C.maroonDeep}` }}>{part}</span>
            <span style={{ fontFamily: tiro, fontSize: 90, color: C.cream, marginTop: 10 }}>{ref}</span>
          </div>
          <div style={place(330, 1180, 420, 420)}><Lotus t={t} /></div>
        </>
      );
    }
    case "shloka":
      return (
        <>
          <Sunburst t={t} a="#2A1050" b="#6A3DB8" rays={36} />
          <Particles t={t} />
          <div style={place(240, 620, 600, 1100)}><Deity d={line.deity} t={t} pose="flute" glow={1.4} /></div>
          <div style={place(240, 1460, 600, 300)}><Lotus t={t} /></div>
          <div style={place(60, 330, 960, 300, { display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", opacity: e })}>
            <span style={{ fontFamily: tiro, fontSize: (line.devanagari ?? "").length > 60 ? 58 : 86, whiteSpace: "pre-line", color: C.yellow, lineHeight: 1.35, textShadow: `0 0 30px ${C.saffron}, 0 4px 0 ${C.maroonDeep}` }}>{line.devanagari}</span>
          </div>
        </>
      );
    case "ritual":
      return (
        <>
          <NightSky t={t} />
          <div style={place(240, 560, 600, 760)}><Devotee t={t} mode="pray" /></div>
          <div style={place(390, 1180, 300, 300, { transform: `scale(${e})` })}><Diya t={t} size={1.5} /></div>
          <Particles t={t} color="#FFD27A" />
        </>
      );
    default:
      return <Sunburst t={t} a={C.saffron} b={C.gold} />;
  }
};

// a shot = place + composition; a change in either re-enters the scene
const shot = (l: Line) => [l.scene, JSON.stringify(l.cast ?? null), l.action ?? "", l.camera ?? "", l.time ?? ""].join("|");

export const Short: React.FC<ShortProps> = ({ lines, audio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const nt = t - LEAD; // narration time
  // scene runs from its line start until next line start
  const idx = Math.max(0, lines.findIndex((l, i) => nt < (lines[i + 1]?.start ?? Infinity)));
  const line = lines[idx];
  if (!line) return <AbsoluteFill style={{ background: C.maroonDeep }} />;
  const sceneStart = idx === 0 ? -LEAD : line.start;
  const sceneEnd = lines[idx + 1]?.start ?? line.end + 1.5;
  const local = nt - sceneStart;
  // keep the same scene object alive across consecutive lines that share a scene (no re-entry)
  let firstSame = idx;
  while (firstSame > 0 && shot(lines[firstSame - 1]) === shot(line)) firstSame--;
  const sceneLocal = nt - (firstSame === 0 ? -LEAD : lines[firstSame].start);
  let lastSame = idx;
  while (lastSame < lines.length - 1 && shot(lines[lastSame + 1]) === shot(line)) lastSame++;
  const groupEnd = lines[lastSame + 1]?.start ?? lines[lastSame].end + 1.5;
  const groupStart = firstSame === 0 ? -LEAD : lines[firstSame].start;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Stage local={sceneLocal} dur={groupEnd - groupStart} camera={line.camera}>
        <Scene line={line} local={sceneLocal} t={t} idx={idx} />
      </Stage>
      <Overlays line={line} local={local} t={t} />
      {/* dark band so captions read over any art */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(180deg, rgba(10,4,6,0) 0%, rgba(10,4,6,.55) 45%, rgba(10,4,6,.8) 100%)" }} />
      <Header text={line.header} local={sceneLocal} />
      {nt >= line.start - 0.05 && nt <= sceneEnd && <Captions line={line} t={nt} />}
      {audio && <Audio src={staticFile(audio)} />}
      {/* progress bar like the reference reels */}
      <div style={{ position: "absolute", top: 60, left: 60, right: 60, height: 8, borderRadius: 4, background: "rgba(255,255,255,.2)" }}>
        <div style={{ width: `${Math.min(100, (t / (lines[lines.length - 1].end + LEAD + 1.5)) * 100)}%`, height: "100%", borderRadius: 4, background: C.gold }} />
      </div>
    </AbsoluteFill>
  );
};
