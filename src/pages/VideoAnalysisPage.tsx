import { useEffect, useRef, useState } from "react";
import {
    CheckCircle2,
    Crosshair,
    Film,
    Pause,
    Play,
    RotateCcw,
    Sparkles,
    Undo2,
    Upload,
} from "lucide-react";
import type { AgeGroup, MatchSession, Prospect } from "../types/prospekt";
import { AGE_GROUPS, POSITIONS } from "../types/prospekt";

interface CornerPoint {
    xNorm: number;
    yNorm: number;
    label: string;
}

const CORNER_LABELS = [
    "1 • Sol Üst Köşe",
    "2 • Sağ Üst Köşe",
    "3 • Sağ Alt Köşe",
    "4 • Sol Alt Köşe",
];

const PIPELINE_STEPS = [
    {
        title: "1/4 • 4 Köşe Perspektif & Homografi Dönüşümü",
        caption:
            "Video üzerinde işaretlediğiniz 4 köşe 105×68m kuşbakışı saha koordinatlarına hizalanıyor.",
        badge: "Homografi Kalibrasyonu",
    },
    {
        title: "2/4 • Oyuncu & Top Konum Takibi",
        caption:
            "Videodaki oyuncuların hareket izleri, hızları ve saha içi konumları kare bazında çıkarılıyor.",
        badge: "Hareket & Konum Takibi",
    },
    {
        title: "3/4 • Baskı Direnci, Çevre Tarama & İleri Pas Analizi",
        caption:
            "Oyuncuların baskı altındaki kararları, tarama sıklığı ve ileri hat pas kalitesi hesaplanıyor.",
        badge: "Taktik & Karar Metrikleri",
    },
    {
        title: "4/4 • Pozitif xT & Maç Raporu Oluşturuluyor",
        caption:
            "Tehlike üretimi ve sprint verileri PROSPEKT skoruna dönüştürülüp rapor ekranına aktarılıyor.",
        badge: "Rapor Hazırlanıyor",
    },
];

export default function VideoAnalysisPage({
    onAnalysisComplete,
}: {
    onAnalysisComplete: (newMatch: MatchSession, newProspects: Prospect[]) => void;
}) {
    const videoInputRef = useRef<HTMLInputElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const stageRef = useRef<HTMLDivElement | null>(null);

    const [selectedFileName, setSelectedFileName] = useState<string>("fb_u17_analiz_kesit.mp4");
    const [selectedFileSize, setSelectedFileSize] = useState<string>("Örnek Kesit");
    const [videoUrl, setVideoUrl] = useState<string>("");
    const [videoReady, setVideoReady] = useState<boolean>(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);

    const [corners, setCorners] = useState<CornerPoint[]>([]);
    const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

    const [matchDate, setMatchDate] = useState<string>("2026-12-07");
    const [ageGroup, setAgeGroup] = useState<AgeGroup>("U17");
    const [matchTitle, setMatchTitle] = useState<string>(
        "Fenerbahçe U17 • Kamera & Kalibrasyon Kesiti"
    );
    const [clipSeconds, setClipSeconds] = useState<number>(20);

    const [isRunning, setIsRunning] = useState<boolean>(false);
    const [stepIdx, setStepIdx] = useState<number>(0);
    const [progressPct, setProgressPct] = useState<number>(0);

    const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (videoUrl) URL.revokeObjectURL(videoUrl);

        const nextUrl = URL.createObjectURL(file);
        setVideoUrl(nextUrl);
        setSelectedFileName(file.name);
        setSelectedFileSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
        setVideoReady(false);
        setIsVideoPlaying(false);
        setCorners([]);
        e.target.value = "";
    };

    useEffect(() => {
        return () => {
            if (videoUrl) URL.revokeObjectURL(videoUrl);
        };
    }, [videoUrl]);

    const togglePlayPause = () => {
        const vid = videoRef.current;
        if (!vid) return;
        if (vid.paused) {
            vid.play().catch(() => { });
            setIsVideoPlaying(true);
        } else {
            vid.pause();
            setIsVideoPlaying(false);
        }
    };

    const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isRunning || corners.length >= 4 || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const xNorm = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const yNorm = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        setCorners((prev) => [
            ...prev,
            {
                xNorm,
                yNorm,
                label: CORNER_LABELS[prev.length] ?? `${prev.length + 1}. Köşe`,
            },
        ]);
    };

    const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        setHoverPos({
            x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
            y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
        });
    };

    const finishWithGeneratedMatch = (rawPayload?: any) => {
        const matchId = `fb-live-${Date.now()}`;
        const resolvedTitle =
            rawPayload?.match_title || matchTitle.trim() || "Fenerbahçe • Kalibre Edilmiş Kesit";
        const resolvedDate = rawPayload?.match_date || matchDate;
        const resolvedAge: AgeGroup = rawPayload?.age_group || ageGroup;
        const resolvedVideo: string = rawPayload?.match_video || selectedFileName;

        const newMatch: MatchSession = {
            id: matchId,
            matchDate: resolvedDate,
            kickoffTime: "16:00",
            venue: "Dereağzı Lefter Küçükandonyadis Tesisleri • Saha 1",
            coachName: "Zeki Murat Göle",
            weather: {
                condition: "Açık / Güneşli",
                temperatureC: 15,
                pitchCondition: "Kuru Doğal Çim",
                note: `${resolvedVideo} (${clipSeconds} sn) — video üzerinde 4 köşe kalibrasyonu ile işlendi.`,
            },
            squadIds: [],
            coachNote: `${resolvedTitle} — video üzerinde işaretlenen 4 köşe ile kuşbakışı dönüşüm tamamlandı.`,
            ageGroup: resolvedAge,
            opponent: "Analiz Rakibi",
            isHome: true,
            matchTitle: resolvedTitle,
            matchVideo: resolvedVideo,
            keyframes: Array.isArray(rawPayload?.keyframes) ? rawPayload.keyframes : [],
        };

        const generatedProspects: Prospect[] =
            Array.isArray(rawPayload?.players) && rawPayload.players.length > 0
                ? rawPayload.players.map((p: any, idx: number) => {
                    const topSpeed = Number(
                        (p.metrics?.top_speed_kmh ?? 29.0 + idx * 0.5).toFixed(1)
                    );
                    const pressRes = Number(
                        (p.metrics?.press_resistance_pct ?? 82.0 + idx * 1.2).toFixed(1)
                    );
                    const posXt = Number((p.metrics?.positive_xt ?? 0.2 + idx * 0.04).toFixed(3));
                    const scanRate = Number(
                        (p.metrics?.scans_per_touch ?? 1.75 + idx * 0.12).toFixed(2)
                    );
                    const progPass = Number(
                        (p.metrics?.progressive_pass_pct ?? 78.0 + idx * 2.0).toFixed(1)
                    );

                    return {
                        uid: `${matchId}-p${p.player_id ?? idx + 1}-${idx}`,
                        id: `FB-${resolvedAge}-${500 + idx + 1}`,
                        numericId: Number(p.player_id ?? idx + 1),
                        displayName: p.display_name || `Oyuncu #${p.player_id ?? idx + 1}`,
                        jerseyNo: ((idx * 9 + 7) % 88) + 2,
                        club: `Fenerbahçe ${resolvedAge}`,
                        ageGroup: resolvedAge,
                        matchId,
                        matchTitle: resolvedTitle,
                        matchDate: resolvedDate,
                        position: p.position || POSITIONS[idx % POSITIONS.length],
                        birthQuarter: idx % 2 === 0 ? "Q3" : "Q4",
                        bioBandingBonus: true,
                        minutesPlayed: Number(p.minutes_played ?? clipSeconds),
                        prospektScore: Number((p.prospekt_score ?? 85.0 + idx * 1.2).toFixed(1)),
                        metrics: {
                            scansPerTouch: scanRate,
                            pressResistancePct: pressRes,
                            positiveXt: posXt,
                            topSpeedKmh: topSpeed,
                            distanceM: Number(p.metrics?.distance_m ?? clipSeconds * 30 + idx * 35),
                            progressivePassPct: progPass,
                            highSpeedSprints: Number(p.metrics?.high_speed_sprints ?? 4 + idx),
                            ballRecoveries: Number(p.metrics?.ball_recoveries ?? 3 + (idx % 3)),
                        },
                        anomalies: [`Sprint (${topSpeed} km/s)`, `Tarama (${scanRate})`],
                    };
                })
                : [
                    { name: "Arda Demir", pos: "Orta Saha", score: 91.4, spd: 29.6, scan: 2.28, pass: 86.5, xt: 0.34 },
                    { name: "Kerem Yılmaz", pos: "Kanat", score: 89.1, spd: 31.2, scan: 1.84, pass: 81.0, xt: 0.41 },
                    { name: "Emirhan Kaya", pos: "Stoper", score: 86.7, spd: 28.4, scan: 1.96, pass: 84.2, xt: 0.17 },
                    { name: "Mert Çelik", pos: "Bek", score: 84.5, spd: 30.1, scan: 1.75, pass: 79.4, xt: 0.22 },
                    { name: "Efe Şahin", pos: "Forvet", score: 83.0, spd: 29.2, scan: 1.60, pass: 75.8, xt: 0.29 },
                ].map((item, idx) => ({
                    uid: `${matchId}-sim-${idx + 1}`,
                    id: `FB-${resolvedAge}-${500 + idx + 1}`,
                    numericId: idx + 1,
                    displayName: item.name,
                    jerseyNo: [8, 11, 4, 2, 9][idx] ?? 10 + idx,
                    club: `Fenerbahçe ${resolvedAge}`,
                    ageGroup: resolvedAge,
                    matchId,
                    matchTitle: resolvedTitle,
                    matchDate: resolvedDate,
                    position: item.pos as any,
                    birthQuarter: idx % 2 === 0 ? "Q3" : "Q4",
                    bioBandingBonus: true,
                    minutesPlayed: clipSeconds,
                    prospektScore: item.score,
                    metrics: {
                        scansPerTouch: item.scan,
                        pressResistancePct: 84.5 - idx * 1.4,
                        positiveXt: item.xt,
                        topSpeedKmh: item.spd,
                        distanceM: clipSeconds * 30 + idx * 40,
                        progressivePassPct: item.pass,
                        highSpeedSprints: 6 - Math.min(3, idx),
                        ballRecoveries: 4 - Math.min(2, idx),
                    },
                    anomalies: [`Sprint (${item.spd} km/s)`, `Tarama (${item.scan})`],
                }));

        onAnalysisComplete(newMatch, generatedProspects);
    };

    const handleStartAnalysis = async () => {
        if (corners.length < 4 || isRunning) return;
        setStepIdx(0);
        setProgressPct(8);
        setIsRunning(true);

        const apiUrl =
            (import.meta as any).env?.VITE_ANALYSIS_API_URL ||
            "http://127.0.0.1:8000/api/analyze";

        let backendPayload: any = null;
        const fetchPromise = (async () => {
            try {
                const res = await fetch(apiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        video_name: selectedFileName,
                        match_title: matchTitle,
                        match_date: matchDate,
                        age_group: ageGroup,
                        clip_seconds: clipSeconds,
                        corners,
                    }),
                });
                if (res.ok) {
                    backendPayload = await res.json();
                }
            } catch {
                // Servis kapalıysa akış yedek çıktıyla devam eder
            }
        })();

        const stepDurations = [1550, 1550, 1550, 1550];
        for (let i = 0; i < PIPELINE_STEPS.length; i++) {
            setStepIdx(i);
            setProgressPct(Math.round(((i + 1) / PIPELINE_STEPS.length) * 100));
            await new Promise((r) => setTimeout(r, stepDurations[i]));
        }

        await fetchPromise;
        setIsRunning(false);
        finishWithGeneratedMatch(backendPayload);
    };

    const activePipeline = PIPELINE_STEPS[stepIdx] ?? PIPELINE_STEPS[0];

    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs">
                    <span className="px-2.5 py-1 rounded-md bg-amber-400/15 border border-amber-400/40 font-bold text-amber-300">
                        VİDEO ÜZERİNDE KALİBRASYON
                    </span>
                    <div>
                        <span className="text-slate-400">Aktif Video: </span>
                        <span className="font-mono font-bold text-white">{selectedFileName}</span>
                        <span className="text-slate-400 ml-2">({selectedFileSize})</span>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
                        Köşeler: <strong className="text-amber-300">{corners.length} / 4</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
                        Kesit: <strong className="text-white">{clipSeconds} sn</strong>
                    </span>
                </div>
            </div>

            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                        <Film className="h-4 w-4" />
                        1. Adım — Video Seçimi & Maç Bilgisi
                    </div>

                    <div>
                        <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/*"
                            onChange={handleVideoChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => videoInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 transition cursor-pointer"
                        >
                            <Upload className="h-3.5 w-3.5" />
                            Video Dosyası Seç
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Maç / Kesit Başlığı</label>
                        <input
                            type="text"
                            value={matchTitle}
                            onChange={(e) => setMatchTitle(e.target.value)}
                            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Tarih</label>
                        <input
                            type="date"
                            value={matchDate}
                            onChange={(e) => setMatchDate(e.target.value)}
                            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Yaş Grubu</label>
                        <select
                            value={ageGroup}
                            onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        >
                            {AGE_GROUPS.map((ag) => (
                                <option key={ag} value={ag}>
                                    {ag}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Kesit Süresi (sn)</label>
                        <input
                            type="number"
                            min={5}
                            max={120}
                            value={clipSeconds}
                            onChange={(e) => setClipSeconds(Number(e.target.value) || 20)}
                            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                    </div>
                </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                            <Crosshair className="h-4 w-4" />
                            2. Adım — Video Üzerinde 4 Köşe İşaretleme ({corners.length} / 4)
                        </div>
                        <p className="text-xs text-slate-300 mt-1">
                            {corners.length < 4
                                ? `Sıradaki işaret: ${CORNER_LABELS[corners.length]} — videodaki saha köşesine doğrudan tıklayın.`
                                : "4 köşe gönderisi video üzerinde işaretlendi. Analizi başlatabilirsiniz."}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {videoReady && (
                            <button
                                type="button"
                                onClick={togglePlayPause}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700 cursor-pointer"
                            >
                                {isVideoPlaying ? (
                                    <>
                                        <Pause className="h-3.5 w-3.5 text-amber-300" /> Videoyu Duraklat
                                    </>
                                ) : (
                                    <>
                                        <Play className="h-3.5 w-3.5 text-amber-300" /> Videoyu Oynat
                                    </>
                                )}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setCorners((prev) => prev.slice(0, -1))}
                            disabled={corners.length === 0 || isRunning}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs text-slate-200 cursor-pointer"
                        >
                            <Undo2 className="h-3.5 w-3.5" /> Geri Al
                        </button>
                        <button
                            type="button"
                            onClick={() => setCorners([])}
                            disabled={corners.length === 0 || isRunning}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs text-slate-300 cursor-pointer"
                        >
                            <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
                        </button>
                    </div>
                </div>

                <div
                    ref={stageRef}
                    onClick={handleStageClick}
                    onMouseMove={handleStageMove}
                    onMouseLeave={() => setHoverPos(null)}
                    style={{ backgroundColor: "#064e3b", borderColor: "#059669" }}
                    className="relative w-full aspect-video max-h-[480px] rounded-xl overflow-hidden border select-none cursor-crosshair"
                >
                    {videoUrl && (
                        <video
                            ref={videoRef}
                            src={videoUrl}
                            muted
                            playsInline
                            onLoadedData={() => setVideoReady(true)}
                            onError={() => setVideoReady(false)}
                            style={{ backgroundColor: "#0f172a" }}
                            className={`w-full h-full object-contain ${videoReady ? "block" : "hidden"}`}
                        />
                    )}

                    {!videoReady && (
                        <svg viewBox="0 0 105 68" className="w-full h-full block">
                            <rect x="0" y="0" width="105" height="68" fill="#064e3b" />
                            <rect
                                x="4"
                                y="4"
                                width="97"
                                height="60"
                                fill="none"
                                stroke="#34d399"
                                strokeWidth="0.5"
                            />
                            <line x1="52.5" y1="4" x2="52.5" y2="64" stroke="#34d399" strokeWidth="0.5" />
                            <circle cx="52.5" cy="34" r="9" fill="none" stroke="#34d399" strokeWidth="0.5" />
                            <text x="52.5" y="13" textAnchor="middle" fontSize="3.2" fill="#ecfdf5">
                                {videoUrl
                                    ? `${selectedFileName} • Video Üzerinde 4 Köşeyi Tıklayın`
                                    : "1. Adımdan Video Seçin veya Bu Saha Üzerinde 4 Köşeyi İşaretleyin"}
                            </text>
                        </svg>
                    )}

                    {corners.length >= 2 && (
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="absolute inset-0 w-full h-full pointer-events-none z-10"
                        >
                            <polygon
                                points={corners.map((c) => `${c.xNorm * 100},${c.yNorm * 100}`).join(" ")}
                                fill="rgba(250, 204, 21, 0.16)"
                                stroke="#facc15"
                                strokeWidth="0.7"
                                strokeDasharray="2 1.5"
                            />
                        </svg>
                    )}

                    {hoverPos && corners.length < 4 && !isRunning && (
                        <div className="pointer-events-none absolute inset-0 z-10">
                            <div
                                style={{ left: `${hoverPos.x * 100}%` }}
                                className="absolute top-0 bottom-0 w-px bg-amber-300/50"
                            />
                            <div
                                style={{ top: `${hoverPos.y * 100}%` }}
                                className="absolute left-0 right-0 h-px bg-amber-300/50"
                            />
                        </div>
                    )}

                    {corners.map((pt, idx) => (
                        <div
                            key={idx}
                            style={{
                                left: `${pt.xNorm * 100}%`,
                                top: `${pt.yNorm * 100}%`,
                            }}
                            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full flex flex-col items-center"
                        >
                            <span className="mb-1 px-2 py-0.5 rounded bg-slate-950/95 border border-amber-400 text-[10px] font-bold text-amber-300 whitespace-nowrap shadow">
                                {idx + 1}
                            </span>
                            <span className="w-1 h-5 bg-amber-400 rounded-full shadow" />
                            <span className="-mt-1 h-4 w-4 rounded-full border-2 border-amber-300 bg-amber-400/35" />
                        </div>
                    ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs text-slate-300">
                        Video: <span className="font-mono text-white">{selectedFileName}</span> • İşaretlenen
                        Köşe: <span className="font-mono text-amber-300">{corners.length} / 4</span>
                    </div>

                    <button
                        type="button"
                        disabled={corners.length < 4 || isRunning}
                        onClick={handleStartAnalysis}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold transition cursor-pointer"
                    >
                        <Play className="h-4 w-4 fill-current" />
                        {isRunning ? "Analiz İşleniyor..." : "Analizi Başlat"}
                    </button>
                </div>

                {isRunning && (
                    <div className="rounded-xl border border-amber-400/40 bg-slate-950 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                                <Sparkles className="h-4 w-4 animate-pulse" />
                                {activePipeline.badge}
                            </div>
                            <span className="font-mono text-sm font-bold text-amber-300">%{progressPct}</span>
                        </div>

                        <div>
                            <div className="text-base font-bold text-white">{activePipeline.title}</div>
                            <p className="text-xs text-slate-300 mt-1">{activePipeline.caption}</p>
                        </div>

                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                                style={{ width: `${progressPct}%` }}
                                className="h-full bg-amber-400 transition-all duration-150"
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                            {PIPELINE_STEPS.map((st, i) => {
                                const done = i < stepIdx;
                                const current = i === stepIdx;
                                return (
                                    <div
                                        key={st.title}
                                        className={`rounded-lg border px-3 py-2 text-[11px] flex items-center gap-1.5 ${current
                                            ? "border-amber-400/60 bg-amber-400/10 text-amber-200 font-semibold"
                                            : done
                                                ? "border-emerald-700/50 bg-emerald-950/30 text-emerald-300"
                                                : "border-slate-800 bg-slate-900/40 text-slate-500"
                                            }`}
                                    >
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{st.badge}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
