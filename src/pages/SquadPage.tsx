import { useMemo, useState } from "react";
import { Plus, Trash2, UserPlus, Users } from "lucide-react";
import type { AgeGroup, PositionType, SquadPlayer } from "../types/prospekt";
import { AGE_GROUPS, POSITIONS } from "../types/prospekt";

export default function SquadPage({
    squadPool,
    onAddPlayer,
    onRemovePlayer,
}: {
    squadPool: SquadPlayer[];
    onAddPlayer: (player: Omit<SquadPlayer, "id">) => void;
    onRemovePlayer: (playerId: string) => void;
}) {
    const [selectedAge, setSelectedAge] = useState<AgeGroup>("U16");
    const [name, setName] = useState("");
    const [jerseyNo, setJerseyNo] = useState("10");
    const [position, setPosition] = useState<PositionType>("Orta Saha");

    const filteredPool = useMemo(
        () => squadPool.filter((p) => p.ageGroup === selectedAge),
        [squadPool, selectedAge]
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        onAddPlayer({
            name: name.trim(),
            jerseyNo: Number(jerseyNo) || 99,
            position,
            ageGroup: selectedAge,
            isStarter: true,
        });
        setName("");
    };

    return (
        <div className="space-y-5">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Users className="h-4 w-4 text-amber-300" />
                    Sezon Kadro Havuzu ({filteredPool.length} Oyuncu)
                </div>

                <div className="flex items-center gap-1.5">
                    {AGE_GROUPS.map((age) => (
                        <button
                            key={age}
                            onClick={() => setSelectedAge(age)}
                            className={`px-3 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${selectedAge === age
                                    ? "bg-amber-400/15 border-amber-400/50 text-amber-300"
                                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            {age}
                        </button>
                    ))}
                </div>
            </div>

            {/* Yeni Oyuncu Ekleme */}
            <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
            >
                <div className="sm:col-span-5">
                    <label className="block text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <UserPlus className="h-3.5 w-3.5 text-amber-300" /> Oyuncu Ad Soyad ({selectedAge})
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Örn: Ege Karahan"
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Forma No</label>
                    <input
                        type="number"
                        value={jerseyNo}
                        onChange={(e) => setJerseyNo(e.target.value)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                </div>

                <div className="sm:col-span-3">
                    <label className="block text-[11px] text-slate-400 mb-1">Mevki</label>
                    <select
                        value={position}
                        onChange={(e) => setPosition(e.target.value as PositionType)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    >
                        {POSITIONS.map((pos) => (
                            <option key={pos} value={pos}>
                                {pos}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="sm:col-span-2">
                    <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold py-2 hover:bg-amber-300 transition cursor-pointer"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Kadroya Ekle
                    </button>
                </div>
            </form>

            {/* Havuz Listesi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredPool.map((player) => (
                    <div
                        key={player.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 flex items-center justify-between"
                    >
                        <div>
                            <span className="font-mono text-xs text-amber-300 font-bold mr-2">
                                #{player.jerseyNo}
                            </span>
                            <span className="text-sm font-semibold text-white">{player.name}</span>
                            <div className="text-xs text-slate-400 mt-0.5">
                                {player.ageGroup} • {player.position}
                            </div>
                        </div>

                        <button
                            onClick={() => onRemovePlayer(player.id)}
                            title="Havuzdan çıkar"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition cursor-pointer"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
