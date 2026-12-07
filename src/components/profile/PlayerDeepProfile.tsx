import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Download,
  Eye,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  Zap,
} from "lucide-react";

interface RadarPillar {
  label: string;
  player: number;
  peerAvg: number;
}

interface PercentileMetric {
  label: string;
  valueText: string;
  percentile: number;
}

interface KeyframePlayer {
  id: number;
  team: "home" | "away";
  x: number;
  y: number;
  isFocus?: boolean;
  yawDeg?: number;
}

interface MatchKeyframe {
  t: number;
  speedKmh: number;
  opponents2m: number;
  ball: { x: number; y: number };
  players: KeyframePlayer[];
}

interface TimelineEvent {
  t: number;
  label: string;
  tag: string;
  type: "scan" | "press" | "xt";
}

const RADAR_DATA: RadarPillar[] = [
  { label: "Bilişsel", player: 91, peerAvg: 54 },
  { label: "Teknik", player: 86, peerAvg: 52 },
  { label: "Fiziksel", player: 58, peerAvg: 63 },
  { label: "Taktiksel", player: 78, peerAvg: 51 },
  { label: "Mental", player: 80, peerAvg: 55 },
];

const PERCENTILES: PercentileMetric[] = [
  { label: "Çevre Kontrolü (Scanning)", valueText: "2.35 / 3sn", percentile: 99 },
  { label: "Baskı Direnci (2m Yarıçap)", valueText: "%91.4", percentile: 97 },
  { label: "Hat Kıran Pas & +xT", valueText: "+0.38 xT", percentile: 96 },
  { label: "Karar Hızı (İlk Temas → Pas)", valueText: "0.74 sn", percentile: 94 },
  { label: "Pas Açısı Yaratma", valueText: "%84.2", percentile: 88 },
  { label: "Top Kaybı Sonrası Reaksiyon", valueText: "1.9 sn", percentile: 82 },
];

const TIMELINE_EVENTS: TimelineEvent[] = [
  { t: 1.5, label: "3x Kafa Taraması (Top Gelmeden)", tag: "SCAN", type: "scan" },
  { t: 4.5, label: "2 Rakip Arasında Yönlendirmeli Kontrol", tag: "BASKI", type: "press" },
  { t: 8.2, label: "Savunma Bloğunu Kıran Dikine Pas (+0.16 xT)", tag: "+xT", type: "xt" },
];

const DURATION = 10.0;

const KEYFRAMES: MatchKeyframe[] = [
  {
    t: 0,
    speedKmh: 11.4,
    opponents2m: 0,
    ball: { x: 38, y: 46 },
    players: [
      { id: 10, team: "home", x: 54, y: 36, isFocus: true, yawDeg: -140 },
      { id: 6, team: "home", x: 38, y: 46 },
      { id: 9, team: "home", x: 74, y: 28 },
      { id: 7, team: "home", x: 68, y: 54 },
      { id: 4, team: "away", x: 58, y: 31 },
      { id: 5, team: "away", x: 61, y: 43 },
      { id: 2, team: "away", x: 76, y: 34 },
    ],
  },
  {
    t: 2.0,
    speedKmh: 14.2,
    opponents2m: 1,
    ball: { x: 46, y: 41 },
    players: [
      { id: 10, team: "home", x: 57, y: 35, isFocus: true, yawDeg: -35 },
      { id: 6, team: "home", x: 41, y: 45 },
      { id: 9, team: "home", x: 77, y: 26 },
      { id: 7, team: "home", x: 73, y: 51 },
      { id: 4, team: "away", x: 59, y: 33 },
      { id: 5, team: "away", x: 60, y: 39 },
      { id: 2, team: "away", x: 78, y: 31 },
    ],
  },
  {
    t: 4.5,
    speedKmh: 19.6,
    opponents2m: 2,
    ball: { x: 61, y: 34 },
    players: [
      { id: 10, team: "home", x: 61, y: 34, isFocus: true, yawDeg: 20 },
      { id: 6, team: "home", x: 45, y: 44 },
      { id: 9, team: "home", x: 82, y: 24 },
      { id: 7, team: "home", x: 79, y: 47 },
      { id: 4, team: "away", x: 62, y: 32 },
      { id: 5, team: "away", x: 62, y: 36 },
      { id: 2, team: "away", x: 80, y: 30 },
    ],
  },
  {
    t: 7.5,
    speedKmh: 23.8,
    opponents2m: 1,
    ball: { x: 69, y: 32 },
    players: [
      { id: 10, team: "home", x: 69, y: 32, isFocus: true, yawDeg: -15 },
      { id: 6, team: "home", x: 50, y: 42 },
      { id: 9, team: "home", x: 89, y: 22 },
      { id: 7, team: "home", x: 85, y: 44 },
      { id: 4, team: "away", x: 66, y: 33 },
      { id: 5, team: "away", x: 67, y: 38 },
      { id: 2, team: "away", x: 85, y: 29 },
    ],
  },
  {
    t: 10.0,
    speedKmh: 16.5,
    opponents2m: 0,
    ball: { x: 92, y: 23 },
    players: [
      { id: 10, team: "home", x: 73, y: 31, isFocus: true, yawDeg: -10 },
      { id: 6, team: "home", x: 54, y: 40 },
      { id: 9, team: "home", x: 93, y: 23 },
      { id: 7, team: "home", x: 89, y: 41 },
      { id: 4, team: "away", x: 71, y: 34 },
      { id: 5, team: "away", x: 72, y: 39 },
      { id: 2, team: "away", x: 89, y: 28 },
    ],
  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getInterpolatedFrame(time: number): MatchKeyframe {
  if (time <= KEYFRAMES[0].t) return KEYFRAMES[0];
  if (time >= KEYFRAMES[KEYFRAMES.length - 1].t) return KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const k1 = KEYFRAMES[i];
    const k2 = KEYFRAMES[i + 1];
    if (time >= k1.t && time <= k2.t) {
      const ratio = (time - k1.t) / (k2.t - k1.t);
      return {
        t: time,
        speedKmh: lerp(k1.speedKmh, k2.speedKmh, ratio),
        opponents2m: ratio < 0.5 ? k1.opponents2m : k2.opponents2m,
        ball: {
          x: lerp(k1.ball.x, k2.ball.x, ratio),
          y: lerp(k1.ball.y, k2.ball.y, ratio),
        },
        players: k1.players.map((p1, idx) => {
          const p2 = k2.players[idx];
          return {
            ...p1,
            x: lerp(p1.x, p2.x, ratio),
            y: lerp(p1.y, p2.y, ratio),
            yawDeg:
              p1.yawDeg !== undefined && p2.yawDeg !== undefined
                ? lerp(p1.yawDeg, p2.yawDeg, ratio)
                : undefined,
          };
        }),
      };
    }
  }
  return KEYFRAMES[0];
}

function FivePillarRadar({ data }: { data: RadarPillar[] }) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 96;

  const getPoint = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / data.length;
    const r = (value / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const toPolygon = (values: number[]) =>
    values
      .map((v, i) => {
        const pt = getPoint(i, v);
        return `${pt.x},${pt.y}`;
      })
      .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[290px]">
        {[25, 50, 75, 100].map((level) => (
          <polygon
            key={level}
            points={toPolygon(data.map(() => level))}
            fill="none"
            stroke="#1e293b"
            strokeWidth="1"
          />
        ))}
        {data.map((_, i) => {
          const pt = getPoint(i, 100);
          return <line key={i} x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke="#1e293b" strokeWidth="1" />;
        })}
        <polygon
          points={toPolygon(data.map((d) => d.peerAvg))}
          fill="rgba(148, 163, 184, 0.12)"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <polygon
          points={toPolygon(data.map((d) => d.player))}
          fill="rgba(16, 185, 129, 0.22)"
          stroke="#10b981"
          strokeWidth="2.2"
        />
        {data.map((d, i) => {
          const pt = getPoint(i, d.player);
          const lbl = getPoint(i, 122);
          return (
            <g key={d.label}>
              <circle cx={pt.x} cy={pt.y} r="3.5" fill="#34d399" />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-300 text-[10px] font-medium"
              >
                {d.label}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + 12}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-emerald-400 text-[10px] font-bold font-mono"
              >
                {d.player}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex items-center gap-5 text-[11px] text-slate-400 mt-1">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/40 border border-emerald-400" />
          Oyuncu Skoru
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-slate-500 bg-slate-500/20" />
          U15 Orta Saha Ort.
        </span>
      </div>
    </div>
  );
}

export default function PlayerDeepProfile({ onBack }: { onBack?: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(1.5);
  const [playbackRate, setPlaybackRate] = useState<0.5 | 1>(1);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTsRef.current = null;
      return;
    }
    let rafId: number;
    const tick = (ts: number) => {
      if (lastTsRef.current !== null) {
        const dt = ((ts - lastTsRef.current) / 1000) * playbackRate;
        setCurrentTime((prev) => {
          const next = prev + dt;
          if (next >= DURATION) {
            setIsPlaying(false);
            return DURATION;
          }
          return next;
        });
      }
      lastTsRef.current = ts;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackRate]);

  const frame = useMemo(() => getInterpolatedFrame(currentTime), [currentTime]);
  const focusPlayer = frame.players.find((p) => p.isFocus)!;

  const activeEvent = useMemo(() => {
    return [...TIMELINE_EVENTS].reverse().find((ev) => currentTime >= ev.t - 0.2) ?? TIMELINE_EVENTS[0];
  }, [currentTime]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12">
      <header className="border-b border-slate-800/80 bg-slate-900/40 px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-700 transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold text-white tracking-tight">IST-U15-#1042</h1>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  <Lock className="h-3 w-3 text-slate-400" /> KVKK Anonim
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  <Zap className="h-3 w-3" /> Bio-Banding (+%8) • RAE Q4 (+%6)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Anadolu Altyapı SK • İstanbul • U15 Orta Saha (10 Numara) • 520 dk izlendi (Güvenilirlik: %100)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right mr-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">
                PROSPEKT Skoru (Baz: 82.0 × 1.14)
              </div>
              <div className="text-2xl font-extrabold text-emerald-400 leading-tight">93.5</div>
            </div>
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:bg-slate-800 transition">
              <Bookmark className="h-3.5 w-3.5 text-emerald-400" /> Kısa Listeye Ekle
            </button>
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition">
              <Download className="h-3.5 w-3.5" /> PDF Rapor
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-6 pt-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white">5 Sütunlu Yetenek Profili</h2>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                A+ Elit Prospekt
              </span>
            </div>
            <FivePillarRadar data={RADAR_DATA} />
          </section>

          <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-white">
                  Orta Saha Alt Metrikleri (Yaş Grubu Yüzdelik Dilimi)
                </h2>
                <span className="text-xs text-slate-500">N = 412 U15 Orta Saha</span>
              </div>

              <div className="space-y-4">
                {PERCENTILES.map((m) => (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">{m.label}</span>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="text-slate-400">{m.valueText}</span>
                        <span
                          className={`font-bold ${
                            m.percentile >= 90 ? "text-emerald-400" : "text-amber-400"
                          }`}
                        >
                          %{m.percentile}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          m.percentile >= 95
                            ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                            : m.percentile >= 85
                            ? "bg-emerald-500"
                            : "bg-amber-400"
                        }`}
                        style={{ width: `${m.percentile}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-400">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                <strong className="text-slate-200">AI Özeti:</strong> Fiziksel skoru (58) akran ortalamasının
                altında olmasına rağmen, çevre kontrolü ve baskı direncinde en iyi %2 diliminde.
              </span>
            </div>
          </section>
        </div>

        <section className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">
                Senkronize Video & 2D Kuşbakışı Taktik Oynatıcı
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium">
                Aktif An: {activeEvent.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
            <div className="lg:col-span-5 p-5 bg-slate-950/60 flex flex-col justify-between gap-4">
              <div className="relative aspect-video rounded-lg border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 flex flex-col items-center justify-center overflow-hidden">
                <span className="text-[11px] uppercase tracking-widest text-slate-500">
                  4K Geniş Açı Kamera Akışı (Senkronize)
                </span>
                <span className="text-2xl font-mono font-bold text-slate-300 mt-1">
                  00:{currentTime.toFixed(1).padStart(4, "0")}
                </span>

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-1 rounded bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  TRACK ID #10 • POSE AKTİF
                </div>

                <div className="absolute bottom-2.5 left-2.5 right-2.5 grid grid-cols-3 gap-2">
                  <div className="rounded bg-slate-950/85 border border-slate-800 px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-500">Anlık Hız</div>
                    <div className="text-xs font-mono font-bold text-white">
                      {frame.speedKmh.toFixed(1)} km/s
                    </div>
                  </div>
                  <div className="rounded bg-slate-950/85 border border-slate-800 px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-500">2m Rakip</div>
                    <div className="text-xs font-mono font-bold text-amber-400">
                      {frame.opponents2m} Oyuncu
                    </div>
                  </div>
                  <div className="rounded bg-slate-950/85 border border-slate-800 px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-500">Baş Açısı</div>
                    <div className="text-xs font-mono font-bold text-cyan-400">
                      {Math.round(focusPlayer.yawDeg ?? 0)}°
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Kritik Anlara Atla (AI Olay Zaman Çizelgesi)
                </div>
                {TIMELINE_EVENTS.map((ev) => (
                  <button
                    key={ev.t}
                    onClick={() => {
                      setCurrentTime(ev.t);
                      setIsPlaying(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs transition ${
                      Math.abs(currentTime - ev.t) < 0.8
                        ? "bg-emerald-500/15 border-emerald-500/50 text-white"
                        : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {ev.type === "scan" && <Eye className="h-3.5 w-3.5 text-cyan-400" />}
                      {ev.type === "press" && <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />}
                      {ev.type === "xt" && <TrendingUp className="h-3.5 w-3.5 text-amber-400" />}
                      <span>{ev.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">00:0{ev.t.toFixed(1)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 p-5 flex flex-col justify-center bg-slate-950/30">
              <svg
                viewBox="-2 -2 109 72"
                className="w-full h-auto rounded-lg border border-slate-800 bg-emerald-950/35"
              >
                <rect x="0" y="0" width="105" height="68" fill="none" stroke="#1e3a34" strokeWidth="0.6" />
                <line x1="52.5" y1="0" x2="52.5" y2="68" stroke="#1e3a34" strokeWidth="0.6" />
                <circle cx="52.5" cy="34" r="9.15" fill="none" stroke="#1e3a34" strokeWidth="0.6" />
                <rect x="0" y="13.84" width="16.5" height="40.32" fill="none" stroke="#1e3a34" strokeWidth="0.6" />
                <rect x="88.5" y="13.84" width="16.5" height="40.32" fill="none" stroke="#1e3a34" strokeWidth="0.6" />

                {focusPlayer && (
                  <g
                    transform={`translate(${focusPlayer.x}, ${focusPlayer.y}) rotate(${
                      focusPlayer.yawDeg ?? 0
                    })`}
                  >
                    <path
                      d="M 0 0 L 14 -6 A 15 15 0 0 1 14 6 Z"
                      fill="rgba(34, 211, 238, 0.22)"
                      stroke="rgba(34, 211, 238, 0.5)"
                      strokeWidth="0.3"
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r="3.2"
                      fill="none"
                      stroke={frame.opponents2m > 0 ? "#fbbf24" : "#10b981"}
                      strokeWidth="0.35"
                      strokeDasharray="1 1"
                    />
                  </g>
                )}

                {currentTime >= 7.2 && (
                  <line
                    x1={focusPlayer.x}
                    y1={focusPlayer.y}
                    x2={frame.ball.x}
                    y2={frame.ball.y}
                    stroke="#fbbf24"
                    strokeWidth="0.5"
                    strokeDasharray="1.2 1"
                  />
                )}

                {frame.players.map((p) => (
                  <g key={`${p.team}-${p.id}`} transform={`translate(${p.x}, ${p.y})`}>
                    <circle
                      r={p.isFocus ? 2.1 : 1.6}
                      fill={p.isFocus ? "#22d3ee" : p.team === "home" ? "#10b981" : "#f43f5e"}
                      stroke="#020617"
                      strokeWidth="0.4"
                    />
                    <text
                      y="0.6"
                      textAnchor="middle"
                      className="fill-slate-950 text-[1.8px] font-bold select-none"
                    >
                      {p.id}
                    </text>
                  </g>
                ))}

                <circle
                  cx={frame.ball.x}
                  cy={frame.ball.y}
                  r="1.05"
                  fill="#ffffff"
                  stroke="#f59e0b"
                  strokeWidth="0.4"
                />
              </svg>

              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="h-9 w-9 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center hover:bg-emerald-400 transition shrink-0"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime(0);
                  }}
                  className="h-9 w-9 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white flex items-center justify-center transition shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <input
                  type="range"
                  min={0}
                  max={DURATION}
                  step={0.05}
                  value={currentTime}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentTime(parseFloat(e.target.value));
                  }}
                  className="flex-1 accent-emerald-500 cursor-pointer"
                />

                <button
                  onClick={() => setPlaybackRate((r) => (r === 1 ? 0.5 : 1))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 font-mono text-xs text-slate-300 hover:text-white shrink-0"
                >
                  {playbackRate}x
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
