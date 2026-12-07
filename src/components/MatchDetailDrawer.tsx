import {
    Calendar,
    Clock,
    CloudSun,
    FileSpreadsheet,
    MapPin,
    User,
    Users,
    X,
} from "lucide-react";
import ClubBadge from "./ClubBadge";
import type { MatchSession, SquadPlayer } from "../types/prospekt";

export default function MatchDetailDrawer({
    match,
    squadPool,
    onClose,
    onOpenReport,
}: {
    match: MatchSession;
    squadPool: SquadPlayer[];
    onClose: () => void;
    onOpenReport: (matchId: string) => void;
}) {
    const matchSquad = squadPool.filter((p) => match.squadIds.includes(p.id));

    return (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-[2px]">
            <div className="w-full max-w-xl h-full bg-slate-950 border-l border-slate-800 flex flex-col justify-between overflow-hidden">
                {/* Üst Başlık */}
                <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-900/60">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-amber-300 font-semibold">{match.matchDate}</span>
                            <span className="text-slate-600">•</span>
                            <span className="font-mono text-slate-300">{match.kickoffTime}</span>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold">
                                {match.ageGroup}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ClubBadge clubName={match.isHome ? "Fenerbahçe" : match.opponent} size="sm" />
                            <h2 className="text-base font-bold text-white">{match.matchTitle}</h2>
                            <ClubBadge clubName={match.isHome ? match.opponent : "Fenerbahçe"} size="sm" />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Salt Okunur Görüntüleme İçeriği */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                            <div className="text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5 text-amber-300" /> Sorumlu Teknik Adam
                            </div>
                            <div className="text-sm font-semibold text-white mt-1">{match.coachName}</div>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                            <div className="text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-amber-300" /> Tarih & Saat
                            </div>
                            <div className="text-sm font-semibold text-white mt-1 font-mono">
                                {match.matchDate} • <Clock className="inline h-3.5 w-3.5 text-slate-400" />{" "}
                                {match.kickoffTime}
                            </div>
                        </div>

                        <div className="sm:col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                            <div className="text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-amber-300" /> Yer / Tesis
                            </div>
                            <div className="text-sm font-semibold text-white mt-1">{match.venue}</div>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                            <div className="text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <CloudSun className="h-3.5 w-3.5 text-sky-300" /> Hava Durumu
                            </div>
                            <div className="text-sm font-semibold text-sky-200 mt-1">
                                {match.weather.condition} • {match.weather.temperatureC}°C
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                            <div className="text-[11px] uppercase tracking-wider text-slate-500">
                                Zemin Durumu
                            </div>
                            <div className="text-sm font-semibold text-slate-100 mt-1">
                                {match.weather.pitchCondition}
                            </div>
                        </div>
                    </div>

                    {/* Teknik Ekip Notu */}
                    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                        <div className="text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                            Teknik Ekip / Maç Notu
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">{match.coachNote}</p>
                        {match.weather.note && (
                            <p className="text-xs text-slate-400 mt-2">{match.weather.note}</p>
                        )}
                    </div>

                    {/* Maç Kadrosu (Salt Okunur Liste) */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                                <Users className="h-4 w-4 text-amber-300" />
                                Maç Kadrosu ({matchSquad.length} Oyuncu)
                            </span>
                            <span className="text-[11px] text-slate-500">{match.ageGroup} Kadrosu</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {matchSquad.map((player) => (
                                <div
                                    key={player.id}
                                    className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-800 bg-slate-900/60 text-xs"
                                >
                                    <div>
                                        <span className="font-mono text-amber-300 font-semibold mr-1.5">
                                            #{player.jerseyNo}
                                        </span>
                                        <span className="font-medium text-white">{player.name}</span>
                                    </div>
                                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                        {player.position}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Alt Aksiyon */}
                <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-3.5 py-2 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                        Kapat
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            onOpenReport(match.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition cursor-pointer"
                    >
                        <FileSpreadsheet className="h-3.5 w-3.5" />
                        Maç Raporuna Git
                    </button>
                </div>
            </div>
        </div>
    );
}
