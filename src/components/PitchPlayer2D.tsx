import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import type { Keyframe, Prospect } from "../types/prospekt";

export default function PitchPlayer2D({
    prospect,
    keyframes,
    onClose,
}: {
    prospect: Prospect;
    keyframes: Keyframe[];
    onClose: () => void;
}) {
    const [kfIndex, setKfIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);

    useEffect(() => {
        setKfIndex(0);
        setIsPlaying(true);
    }, [prospect.uid]);

    useEffect(() => {
        if (!isPlaying || keyframes.length === 0) return;
        const timer = setInterval(() => {
            setKfIndex((prev) => (prev + 1 < keyframes.length ? prev + 1 : 0));
        }, 200);
        return () => clearInterval(timer);
    }, [isPlaying, keyframes.length]);

    const currentKf = keyframes[kfIndex] ?? null;

    return (
        <section className="rounded-xl border border-amber-400/40 bg-slate-900/90 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                            2D Kuşbakışı Saha — {prospect.displayName} #{prospect.jerseyNo}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                            Skor: {prospect.prospektScore}
                        </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                        {prospect.matchDate} • {prospect.matchTitle}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsPlaying((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white cursor-pointer"
                    >
                        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {isPlaying ? "Duraklat" : "Oynat"}
                    </button>
                    <button
                        onClick={() => setKfIndex(0)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                        onClick={onClose}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                        <X className="h-3.5 w-3.5" />
                        Kapat
                    </button>
                </div>
            </div>

            {currentKf ? (
                <>
                    <div className="relative w-full aspect-[105/68] max-h-[380px] rounded-xl overflow-hidden border border-emerald-700/50 bg-emerald-950/70">
                        <svg viewBox="0 0 105 68" className="w-full h-full">
                            <rect x="0" y="0" width="105" height="68" fill="#064e3b" opacity="0.55" />
                            <rect x="2" y="2" width="101" height="64" fill="none" stroke="#34d399" strokeWidth="0.4" opacity="0.6" />
                            <line x1="52.5" y1="2" x2="52.5" y2="66" stroke="#34d399" strokeWidth="0.4" opacity="0.6" />
                            <circle cx="52.5" cy="34" r="9.15" fill="none" stroke="#34d399" strokeWidth="0.4" opacity="0.6" />
                            <rect x="2" y="13.84" width="16.5" height="40.32" fill="none" stroke="#34d399" strokeWidth="0.4" opacity="0.6" />
                            <rect x="86.5" y="13.84" width="16.5" height="40.32" fill="none" stroke="#34d399" strokeWidth="0.4" opacity="0.6" />

                            {currentKf.players.map((pl) => {
                                const isTarget = pl.player_id === prospect.numericId;
                                const fill = isTarget ? "#facc15" : pl.team_id === 0 ? "#38bdf8" : "#f87171";
                                return (
                                    <g key={pl.player_id}>
                                        {isTarget && (
                                            <circle cx={pl.x} cy={pl.y} r="2.8" fill="none" stroke="#facc15" strokeWidth="0.5" opacity="0.85" />
                                        )}
                                        <circle cx={pl.x} cy={pl.y} r={isTarget ? "1.6" : "1.15"} fill={fill} stroke="#020617" strokeWidth="0.3" />
                                    </g>
                                );
                            })}

                            {currentKf.ball && (
                                <circle cx={currentKf.ball.x} cy={currentKf.ball.y} r="0.85" fill="#ffffff" stroke="#020617" strokeWidth="0.25" />
                            )}
                        </svg>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="font-mono text-amber-300 w-16">{currentKf.time_s.toFixed(1)}s</span>
                        <input
                            type="range"
                            min={0}
                            max={Math.max(0, keyframes.length - 1)}
                            value={kfIndex}
                            onChange={(e) => {
                                setIsPlaying(false);
                                setKfIndex(Number(e.target.value));
                            }}
                            className="flex-1 accent-amber-400 cursor-pointer"
                        />
                        <span className="font-mono text-slate-500">
                            {kfIndex + 1}/{keyframes.length}
                        </span>
                    </div>
                </>
            ) : (
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
                    Bu kayıt için 2D kare koordinatı bulunmuyor; canlı JSON verisi yüklendiğinde 2D kuşbakışı oynatıcı aktifleşir.
                </div>
            )}
        </section>
    );
}
