import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import type { Prospect } from "../types/prospekt";

export default function HighlightsPage({
    prospects,
    onSelectProspect,
}: {
    prospects: Prospect[];
    onSelectProspect: (prospect: Prospect) => void;
}) {
    const [focusMetric, setFocusMetric] = useState<"score" | "scan" | "pass" | "xt" | "speed">(
        "score"
    );

    const ranked = useMemo(() => {
        return [...prospects]
            .sort((a, b) => {
                if (focusMetric === "scan") return b.metrics.scansPerTouch - a.metrics.scansPerTouch;
                if (focusMetric === "pass") return b.metrics.progressivePassPct - a.metrics.progressivePassPct;
                if (focusMetric === "xt") return b.metrics.positiveXt - a.metrics.positiveXt;
                if (focusMetric === "speed") return b.metrics.topSpeedKmh - a.metrics.topSpeedKmh;
                return b.prospektScore - a.prospektScore;
            })
            .slice(0, 12);
    }, [prospects, focusMetric]);

    return (
        <div className="space-y-5">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    Öne Çıkan Performanslar
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {[
                        { key: "score", label: "Genel Skor" },
                        { key: "scan", label: "Çevre Tarama" },
                        { key: "pass", label: "İleri Pas %" },
                        { key: "xt", label: "Pozitif xT" },
                        { key: "speed", label: "Maks. Sprint" },
                    ].map((item) => (
                        <button
                            key={item.key}
                            onClick={() => setFocusMetric(item.key as any)}
                            className={`px-2.5 py-1 rounded-md border transition cursor-pointer ${focusMetric === item.key
                                ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ranked.map((player, idx) => (
                    <div
                        key={player.uid}
                        onClick={() => onSelectProspect(player)}
                        className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-amber-400/50 transition cursor-pointer space-y-3"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="text-xs font-mono text-slate-500">#{idx + 1} ÖNE ÇIKAN</div>
                                <div className="font-bold text-white text-sm mt-0.5">
                                    {player.displayName}{" "}
                                    <span className="text-xs font-mono text-slate-400">#{player.jerseyNo}</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    {player.club} • {player.position}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    {player.matchDate} • {player.matchTitle}
                                </p>
                            </div>

                            <div className="text-right">
                                <div className="text-xl font-bold text-amber-300">{player.prospektScore}</div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-500">Skor</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-950/70 p-2.5 text-center border border-slate-800/80">
                            <div>
                                <div className="text-[10px] text-slate-500">Sprint</div>
                                <div className="text-xs font-mono text-cyan-300">{player.metrics.topSpeedKmh} km/s</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500">İleri Pas</div>
                                <div className="text-xs font-mono text-sky-300">%{player.metrics.progressivePassPct}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500">+xT</div>
                                <div className="text-xs font-mono text-amber-300">+{player.metrics.positiveXt.toFixed(3)}</div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {player.anomalies.map((tag) => (
                                <span
                                    key={tag}
                                    className="text-[11px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-200 border border-amber-400/20"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
