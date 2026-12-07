import { useMemo, useState } from "react";
import {
    Calendar,
    CloudSun,
    FileSpreadsheet,
    MapPin,
    SlidersHorizontal,
    User,
    Users,
} from "lucide-react";
import ClubBadge from "../components/ClubBadge";
import type { MatchSession, Prospect } from "../types/prospekt";
import { AGE_GROUPS } from "../types/prospekt";

export default function MatchesPage({
    matches,
    prospects,
    onOpenMatchDetail,
    onOpenMatchReports,
}: {
    matches: MatchSession[];
    prospects: Prospect[];
    onOpenMatchDetail: (match: MatchSession) => void;
    onOpenMatchReports: (matchId: string) => void;
}) {
    const [selectedAge, setSelectedAge] = useState<string>("Tümü");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

    const groupedByDate = useMemo(() => {
        const filtered = [...matches]
            .filter((m) => selectedAge === "Tümü" || m.ageGroup === selectedAge)
            .sort((a, b) =>
                sortOrder === "desc"
                    ? b.matchDate.localeCompare(a.matchDate)
                    : a.matchDate.localeCompare(b.matchDate)
            );

        const groups: Array<{ date: string; items: MatchSession[] }> = [];
        for (const m of filtered) {
            const existing = groups.find((g) => g.date === m.matchDate);
            if (existing) {
                existing.items.push(m);
            } else {
                groups.push({ date: m.matchDate, items: [m] });
            }
        }
        return groups;
    }, [matches, selectedAge, sortOrder]);

    const totalCount = useMemo(
        () => groupedByDate.reduce((acc, g) => acc + g.items.length, 0),
        [groupedByDate]
    );

    return (
        <div className="space-y-5">
            {/* Üst Filtre Çubuğu */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Calendar className="h-4 w-4 text-amber-300" />
                    Maç Takvimi ({totalCount} Maç • {groupedByDate.length} Gün)
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {["Tümü", ...AGE_GROUPS].map((age) => (
                        <button
                            key={age}
                            onClick={() => setSelectedAge(age)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${selectedAge === age
                                    ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            {age}
                        </button>
                    ))}

                    <button
                        onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                        className="ml-2 px-2.5 py-1 rounded-md text-xs bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                        Tarih: {sortOrder === "desc" ? "En Yeni" : "En Eski"}
                    </button>
                </div>
            </div>

            {/* Tarihsel Gruplu Kutu Listesi */}
            <div className="space-y-5">
                {groupedByDate.map((group) => (
                    <section
                        key={group.date}
                        className="rounded-2xl border border-slate-800/90 bg-slate-900/40 p-4 space-y-3"
                    >
                        {/* Tarih Başlık Kutusu */}
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 px-1">
                            <div className="flex items-center gap-2.5">
                                <span className="px-2.5 py-1 rounded-md bg-amber-400/15 border border-amber-400/40 font-mono text-xs font-bold text-amber-300">
                                    {group.date}
                                </span>
                                <span className="text-xs font-semibold text-slate-300">
                                    Maç Günü Kayıtları
                                </span>
                            </div>
                            <span className="text-[11px] font-mono text-slate-400">
                                {group.items.length} Maç
                            </span>
                        </div>

                        {/* Gün İçindeki Tek Satır Maç Kartları */}
                        <div className="space-y-2.5">
                            {group.items.map((match) => {
                                const matchPlayers = prospects.filter((p) => p.matchId === match.id);
                                const weatherCondition = match.weather?.condition ?? "Açık / Güneşli";
                                const temperatureC = match.weather?.temperatureC ?? 15;
                                const squadCount = match.squadIds?.length ?? 0;

                                return (
                                    <div
                                        key={match.id}
                                        className="rounded-xl border border-slate-800 bg-slate-900/80 hover:border-slate-700 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition"
                                    >
                                        {/* Sol: 1. Satır Maç Adı + 2. Satır Antrenör & Bağlam */}
                                        <div className="space-y-2 min-w-0 flex-1">
                                            {/* 1. Paragraf / Satır: Maç Adı */}
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <ClubBadge
                                                    clubName={match.isHome ? "Fenerbahçe" : match.opponent}
                                                    size="sm"
                                                />
                                                <h3 className="text-sm sm:text-[15px] font-bold text-white tracking-tight">
                                                    {match.matchTitle}
                                                </h3>
                                                <ClubBadge
                                                    clubName={match.isHome ? match.opponent : "Fenerbahçe"}
                                                    size="sm"
                                                />
                                                <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-semibold text-amber-300">
                                                    {match.ageGroup}
                                                </span>
                                                <span className="font-mono text-[11px] text-slate-400">
                                                    Saat {match.kickoffTime ?? "14:00"}
                                                </span>
                                            </div>

                                            {/* 2. Paragraf / Satır: Antrenör Adı + Saha / Hava / Kadro */}
                                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                                                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
                                                    <User className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                                                    <span>Antrenör: {match.coachName ?? "Teknik Sorumlu"}</span>
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 text-slate-400">
                                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                                    <span>{match.venue ?? "Dereağzı Tesisleri"}</span>
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 text-sky-300">
                                                    <CloudSun className="h-3.5 w-3.5 shrink-0" />
                                                    <span>
                                                        {weatherCondition}, {temperatureC}°C
                                                    </span>
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                                                    <Users className="h-3.5 w-3.5 shrink-0" />
                                                    <span>
                                                        Kadro: {squadCount} • {matchPlayers.length} Analiz
                                                    </span>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Sağ: 2 Buton */}
                                        <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                                            <button
                                                type="button"
                                                onClick={() => onOpenMatchDetail(match)}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white border border-slate-700 transition cursor-pointer"
                                            >
                                                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
                                                Maç Detay
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onOpenMatchReports(match.id)}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 transition cursor-pointer"
                                            >
                                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                                Rapor
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}
