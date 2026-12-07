import { useMemo, useState } from "react";
import {
    Crosshair,
    Eye,
    Filter,
    Search,
    ShieldCheck,
    TrendingUp,
    Zap,
} from "lucide-react";
import type { MatchSession, Prospect } from "../types/prospekt";
import { POSITIONS } from "../types/prospekt";

export default function ReportsPage({
    matches,
    prospects,
    selectedMatchId,
    onChangeMatchId,
    onSelectProspect,
}: {
    matches: MatchSession[];
    prospects: Prospect[];
    selectedMatchId: string;
    onChangeMatchId: (id: string) => void;
    onSelectProspect: (prospect: Prospect) => void;
}) {
    const [search, setSearch] = useState("");
    const [selectedPosition, setSelectedPosition] = useState<string>("Tümü");
    const [onlyBioBanding, setOnlyBioBanding] = useState(false);
    const [onlyLateBirth, setOnlyLateBirth] = useState(false);
    const [sortBy, setSortBy] = useState<"date" | "score" | "xt" | "speed" | "scan" | "pass">(
        "date"
    );

    const sortedMatches = useMemo(
        () => [...matches].sort((a, b) => b.matchDate.localeCompare(a.matchDate)),
        [matches]
    );

    const filteredProspects = useMemo(() => {
        return prospects
            .filter((p) => {
                const matchesMatch = selectedMatchId === "TUMU" || p.matchId === selectedMatchId;
                const q = search.toLowerCase();
                const matchesSearch =
                    p.displayName.toLowerCase().includes(q) ||
                    p.matchTitle.toLowerCase().includes(q) ||
                    p.matchDate.includes(q) ||
                    p.position.toLowerCase().includes(q);
                const matchesPos = selectedPosition === "Tümü" || p.position === selectedPosition;
                const matchesBio = !onlyBioBanding || p.bioBandingBonus;
                const matchesRae = !onlyLateBirth || p.birthQuarter === "Q3" || p.birthQuarter === "Q4";
                return matchesMatch && matchesSearch && matchesPos && matchesBio && matchesRae;
            })
            .sort((a, b) => {
                if (sortBy === "date") {
                    const d = b.matchDate.localeCompare(a.matchDate);
                    return d !== 0 ? d : b.prospektScore - a.prospektScore;
                }
                if (sortBy === "xt") return b.metrics.positiveXt - a.metrics.positiveXt;
                if (sortBy === "speed") return b.metrics.topSpeedKmh - a.metrics.topSpeedKmh;
                if (sortBy === "scan") return b.metrics.scansPerTouch - a.metrics.scansPerTouch;
                if (sortBy === "pass") return b.metrics.progressivePassPct - a.metrics.progressivePassPct;
                return b.prospektScore - a.prospektScore;
            });
    }, [prospects, selectedMatchId, search, selectedPosition, onlyBioBanding, onlyLateBirth, sortBy]);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                    onClick={() => onChangeMatchId("TUMU")}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${selectedMatchId === "TUMU"
                        ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                >
                    Tüm Maçlar
                </button>
                {sortedMatches.map((m) => (
                    <button
                        key={m.id}
                        onClick={() => onChangeMatchId(m.id)}
                        className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${selectedMatchId === m.id
                            ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                    >
                        <span className="font-mono text-[11px] text-slate-400 mr-1.5">{m.matchDate}</span>
                        {m.matchTitle}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-3 space-y-5 rounded-xl border border-slate-800 bg-slate-900/50 p-5 h-fit">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Filter className="h-4 w-4 text-amber-300" />
                        Rapor Filtreleri
                    </div>

                    <div className="relative">
                        <Search className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Oyuncu, maç veya tarih..."
                            className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-slate-400 mb-2">Mevki</label>
                        <div className="grid grid-cols-2 gap-1.5">
                            {["Tümü", ...POSITIONS].map((pos) => (
                                <button
                                    key={pos}
                                    onClick={() => setSelectedPosition(pos)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${selectedPosition === pos
                                        ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                                        }`}
                                >
                                    {pos}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 space-y-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={onlyBioBanding}
                                onChange={(e) => setOnlyBioBanding(e.target.checked)}
                                className="mt-0.5 rounded border-slate-700 bg-slate-950 text-amber-400 focus:ring-0"
                            />
                            <span className="text-xs">
                                <span className="block text-slate-200 font-medium">Bio-Banding Potansiyel</span>
                                <span className="text-slate-500">Öne çıkan gelişim profilleri</span>
                            </span>
                        </label>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={onlyLateBirth}
                                onChange={(e) => setOnlyLateBirth(e.target.checked)}
                                className="mt-0.5 rounded border-slate-700 bg-slate-950 text-amber-400 focus:ring-0"
                            />
                            <span className="text-xs">
                                <span className="block text-slate-200 font-medium">RAE Avantajı (Q3 / Q4)</span>
                                <span className="text-slate-500">Yıl sonu doğumlu oyuncular</span>
                            </span>
                        </label>
                    </div>
                </aside>

                <main className="lg:col-span-9 rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-white">
                            Maç ve Oyuncu Raporları{" "}
                            <span className="text-xs font-normal text-slate-400">
                                ({filteredProspects.length} kayıt)
                            </span>
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="text-slate-500 mr-1">Sırala:</span>
                            {[
                                { key: "date", label: "Tarih" },
                                { key: "score", label: "Skor" },
                                { key: "speed", label: "Maks. Hız" },
                                { key: "scan", label: "Tarama" },
                                { key: "pass", label: "İleri Pas %" },
                                { key: "xt", label: "+xT" },
                            ].map((opt) => (
                                <button
                                    key={opt.key}
                                    onClick={() => setSortBy(opt.key as any)}
                                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${sortBy === opt.key
                                        ? "bg-slate-800 text-amber-300 font-medium"
                                        : "text-slate-400 hover:text-slate-200"
                                        }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-950/40">
                                    <th className="py-3 px-4">Oyuncu / Mevki</th>
                                    <th className="py-3 px-3">Tarih / Maç</th>
                                    <th className="py-3 px-3 text-right">
                                        <span className="inline-flex items-center gap-1">
                                            <Zap className="h-3.5 w-3.5 text-cyan-400" /> Hız
                                        </span>
                                    </th>
                                    <th className="py-3 px-3 text-right">
                                        <span className="inline-flex items-center gap-1">
                                            <Eye className="h-3.5 w-3.5 text-indigo-400" /> Tarama
                                        </span>
                                    </th>
                                    <th className="py-3 px-3 text-right">
                                        <span className="inline-flex items-center gap-1">
                                            <Crosshair className="h-3.5 w-3.5 text-sky-400" /> İleri Pas
                                        </span>
                                    </th>
                                    <th className="py-3 px-3 text-right">
                                        <span className="inline-flex items-center gap-1">
                                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Baskı
                                        </span>
                                    </th>
                                    <th className="py-3 px-3 text-right">
                                        <span className="inline-flex items-center gap-1">
                                            <TrendingUp className="h-3.5 w-3.5 text-amber-400" /> +xT
                                        </span>
                                    </th>
                                    <th className="py-3 px-4 text-right">Skor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70 text-sm">
                                {filteredProspects.map((p) => (
                                    <tr
                                        key={p.uid}
                                        onClick={() => onSelectProspect(p)}
                                        className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                                    >
                                        <td className="py-3.5 px-4">
                                            <div className="font-medium text-white">
                                                {p.displayName}{" "}
                                                <span className="text-xs font-mono text-slate-400">#{p.jerseyNo}</span>
                                            </div>
                                            <div className="text-xs text-slate-400 mt-0.5">
                                                {p.club} • {p.position} • {p.minutesPlayed} dk ({p.metrics.distanceM} m)
                                            </div>
                                        </td>

                                        <td className="py-3.5 px-3 text-xs">
                                            <div className="font-mono text-amber-300">{p.matchDate}</div>
                                            <div className="text-slate-400 mt-0.5">{p.matchTitle}</div>
                                        </td>

                                        <td className="py-3.5 px-3 text-right font-mono text-xs text-cyan-300">
                                            {p.metrics.topSpeedKmh.toFixed(1)} km/s
                                        </td>
                                        <td className="py-3.5 px-3 text-right font-mono text-xs text-indigo-300">
                                            {p.metrics.scansPerTouch.toFixed(2)}
                                        </td>
                                        <td className="py-3.5 px-3 text-right font-mono text-xs text-sky-300">
                                            %{p.metrics.progressivePassPct.toFixed(1)}
                                        </td>
                                        <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-200">
                                            %{p.metrics.pressResistancePct.toFixed(1)}
                                        </td>
                                        <td className="py-3.5 px-3 text-right font-mono text-xs text-amber-300">
                                            +{p.metrics.positiveXt.toFixed(3)}
                                        </td>

                                        <td className="py-3.5 px-4 text-right">
                                            <span className="inline-flex items-center justify-center min-w-[48px] px-2 py-1 rounded-lg bg-amber-400/15 border border-amber-400/30 font-bold text-amber-300 text-sm">
                                                {p.prospektScore}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        </div>
    );
}
