import { useMemo, useRef, useState } from "react";
import {
  Activity,
  Calendar,
  FileSpreadsheet,
  Film,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import PitchPlayer2D from "../components/PitchPlayer2D";
import MatchDetailDrawer from "../components/MatchDetailDrawer";
import type {
  Keyframe,
  MatchSession,
  Prospect,
  SquadPlayer,
} from "../types/prospekt";
import { buildRealisticDemoData, POSITIONS } from "../types/prospekt";
import MatchesPage from "./MatchesPage";
import HighlightsPage from "./HighlightsPage";
import ReportsPage from "./ReportsPage";
import SquadPage from "./SquadPage";
import VideoAnalysisPage from "./VideoAnalysisPage";

type ActiveMenu = "matches" | "highlights" | "reports" | "squad" | "video";

const {
  matches: INITIAL_MATCHES,
  prospects: INITIAL_PROSPECTS,
  initialSquad: INITIAL_SQUAD,
} = buildRealisticDemoData();
const QUARTERS: Array<"Q1" | "Q2" | "Q3" | "Q4"> = ["Q1", "Q2", "Q3", "Q4"];

export default function ScoutDashboard({
  onSelectPlayer,
}: {
  onSelectPlayer?: (id: string) => void;
}) {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>("matches");
  const [matches, setMatches] = useState<MatchSession[]>(INITIAL_MATCHES);
  const [prospects, setProspects] = useState<Prospect[]>(INITIAL_PROSPECTS);
  const [squadPool, setSquadPool] = useState<SquadPlayer[]>(INITIAL_SQUAD);
  const [selectedMatchId, setSelectedMatchId] = useState<string>("TUMU");
  const [drawerMatchId, setDrawerMatchId] = useState<string | null>(null);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeKeyframes = useMemo(() => {
    if (!selectedProspect) return [];
    return matches.find((m) => m.id === selectedProspect.matchId)?.keyframes ?? [];
  }, [matches, selectedProspect]);

  const drawerMatch = useMemo(() => {
    if (!drawerMatchId) return null;
    return matches.find((m) => m.id === drawerMatchId) ?? null;
  }, [matches, drawerMatchId]);

  const handleSelectProspect = (player: Prospect) => {
    onSelectPlayer?.(player.id);
    setSelectedProspect(player);
  };

  const handleOpenMatchReports = (matchId: string) => {
    setSelectedMatchId(matchId);
    setSelectedProspect(null);
    setActiveMenu("reports");
  };

  const handleAddPlayerToPool = (player: Omit<SquadPlayer, "id">) => {
    const created: SquadPlayer = {
      ...player,
      id: `sq-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setSquadPool((prev) => [created, ...prev]);
    setMatches((prev) =>
      prev.map((m) =>
        m.ageGroup === created.ageGroup ? { ...m, squadIds: [...m.squadIds, created.id] } : m
      )
    );
  };

  const handleRemovePlayerFromPool = (playerId: string) => {
    setSquadPool((prev) => prev.filter((p) => p.id !== playerId));
    setMatches((prev) =>
      prev.map((m) => ({ ...m, squadIds: m.squadIds.filter((id) => id !== playerId) }))
    );
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const raw = JSON.parse(String(ev.target?.result));
          if (!Array.isArray(raw.players)) {
            alert("Geçersiz PROSPEKT JSON formatı.");
            return;
          }

          const matchDate: string = raw.match_date || new Date().toISOString().slice(0, 10);
          const matchTitle: string =
            raw.match_title ||
            `Fenerbahçe Analiz • ${(raw.match_video || file.name).replace(/\.[^.]+$/, "")}`;
          const matchId = `${matchDate}-${raw.match_video || file.name}-${Math.random()
            .toString(36)
            .slice(2, 6)}`;
          const loadedKfs: Keyframe[] = Array.isArray(raw.keyframes) ? raw.keyframes : [];

          const newMatch: MatchSession = {
            id: matchId,
            matchDate,
            kickoffTime: "15:00",
            venue: "Dereağzı Lefter Küçükandonyadis Tesisleri • Saha 1",
            coachName: "Zeki Murat Göle",
            weather: {
              condition: "Parçalı Bulutlu",
              temperatureC: 14,
              pitchCondition: "Kuru Doğal Çim",
              note: "Maç öncesi kaydedilen saha koşulları.",
            },
            squadIds: squadPool.filter((sp) => sp.ageGroup === "U17").map((sp) => sp.id),
            coachNote: "Görüntü analizi üzerinden aktarılan maç kaydı.",
            ageGroup: "U17",
            opponent: "Analiz Kesiti",
            isHome: true,
            matchTitle,
            matchVideo: raw.match_video || file.name,
            keyframes: loadedKfs,
          };

          const mapped: Prospect[] = raw.players.map((p: any, idx: number) => {
            const topSpeed = Number((p.metrics?.top_speed_kmh ?? 26.0).toFixed(1));
            const pressRes = Number((p.metrics?.press_resistance_pct ?? 78.0).toFixed(1));
            const posXt = Number((p.metrics?.positive_xt ?? 0.14).toFixed(3));
            const distM = Math.round(p.metrics?.distance_m ?? 7200);
            const scanRate = Number((1.4 + ((idx * 19) % 11) * 0.1).toFixed(2));
            const progPass = Number((70 + ((idx * 13) % 21)).toFixed(1));

            return {
              uid: `${matchId}-${p.player_id}`,
              id: `FB-TRK-${p.player_id}`,
              numericId: Number(p.player_id),
              displayName: `Oyuncu #${p.player_id}`,
              jerseyNo: ((Number(p.player_id) * 7) % 89) + 2,
              club: "Fenerbahçe U17",
              ageGroup: "U17",
              matchId,
              matchTitle,
              matchDate,
              position: POSITIONS[idx % POSITIONS.length],
              birthQuarter: QUARTERS[idx % QUARTERS.length],
              bioBandingBonus: (p.prospekt_score ?? 0) >= 75,
              minutesPlayed: p.minutes_played ?? 65,
              prospektScore: p.prospekt_score ?? 80,
              metrics: {
                scansPerTouch: scanRate,
                pressResistancePct: pressRes,
                positiveXt: posXt,
                topSpeedKmh: topSpeed,
                distanceM: distM,
                progressivePassPct: progPass,
                highSpeedSprints: 10 + ((idx * 7) % 18),
                ballRecoveries: 5 + ((idx * 5) % 11),
              },
              anomalies: [`Maks. Hız (${topSpeed} km/s)`, `İleri Pas (%${progPass})`],
            };
          });

          setMatches((prev) => [newMatch, ...prev]);
          setProspects((prev) => [...mapped, ...prev]);
          setSelectedMatchId(matchId);
          setActiveMenu("reports");
        } catch {
          alert("JSON dosyası okunamadı.");
        }
      };
      reader.readAsText(file);
    });

    e.target.value = "";
  };

  const navItems: Array<{ key: ActiveMenu; label: string; icon: typeof Calendar }> = [
    { key: "matches", label: "Maçlar", icon: Calendar },
    { key: "highlights", label: "Öne Çıkan Performanslar", icon: Sparkles },
    { key: "reports", label: "Maç ve Oyuncu Raporları", icon: FileSpreadsheet },
    { key: "squad", label: "Sezon Kadrosu", icon: Users },
    { key: "video", label: "Video & Analiz", icon: Film },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
              <Activity className="h-4 w-4 text-amber-300" />
            </div>
            <div>
              <span className="font-bold tracking-wider text-white text-sm">PROSPEKT</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold">
                FENERBAHÇE ANALİZ
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveMenu(item.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${isActive
                      ? "bg-amber-400/15 text-amber-300 border border-amber-400/40"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
                    }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            multiple
            onChange={handleJsonUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            JSON Yükle
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-6 py-6 space-y-6">
        {selectedProspect && (
          <PitchPlayer2D
            prospect={selectedProspect}
            keyframes={activeKeyframes}
            onClose={() => setSelectedProspect(null)}
          />
        )}

        {activeMenu === "matches" && (
          <MatchesPage
            matches={matches}
            prospects={prospects}
            onOpenMatchDetail={(m) => setDrawerMatchId(m.id)}
            onOpenMatchReports={handleOpenMatchReports}
          />
        )}

        {activeMenu === "highlights" && (
          <HighlightsPage
            prospects={prospects}
            onSelectProspect={handleSelectProspect}
          />
        )}

        {activeMenu === "reports" && (
          <ReportsPage
            matches={matches}
            prospects={prospects}
            selectedMatchId={selectedMatchId}
            onChangeMatchId={setSelectedMatchId}
            onSelectProspect={handleSelectProspect}
          />
        )}

        {activeMenu === "squad" && (
          <SquadPage
            squadPool={squadPool}
            onAddPlayer={handleAddPlayerToPool}
            onRemovePlayer={handleRemovePlayerFromPool}
          />
        )}

        {activeMenu === "video" && (
          <VideoAnalysisPage
            onAnalysisComplete={(newMatch, newProspects) => {
              setMatches((prev) => [newMatch, ...prev]);
              setProspects((prev) => [...newProspects, ...prev]);
              setSelectedMatchId(newMatch.id);
              setActiveMenu("reports");
            }}
          />
        )}
      </div>

      {drawerMatch && (
        <MatchDetailDrawer
          match={drawerMatch}
          squadPool={squadPool}
          onClose={() => setDrawerMatchId(null)}
          onOpenReport={handleOpenMatchReports}
        />
      )}
    </div>
  );
}
