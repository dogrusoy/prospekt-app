export interface KeyframePlayer {
    player_id: number;
    team_id: number;
    x: number;
    y: number;
    speed_kmh: number;
}

export interface Keyframe {
    time_s: number;
    ball: { x: number; y: number } | null;
    players: KeyframePlayer[];
}

export type AgeGroup = "U14" | "U15" | "U16" | "U17" | "U19";
export type PositionType = "Stoper" | "Orta Saha" | "Kanat" | "Forvet" | "Bek";

export interface WeatherInfo {
    condition: "Açık / Güneşli" | "Parçalı Bulutlu" | "Kapalı" | "Hafif Yağmurlu" | "Rüzgarlı";
    temperatureC: number;
    pitchCondition: "Kuru Doğal Çim" | "Nemli Doğal Çim" | "Sentetik Zemin";
    note?: string;
}

export interface SquadPlayer {
    id: string;
    name: string;
    jerseyNo: number;
    position: PositionType;
    ageGroup: AgeGroup;
    isStarter: boolean;
}

export interface MatchSession {
    id: string;
    matchDate: string;
    kickoffTime: string;
    venue: string;
    coachName: string;
    weather: WeatherInfo;
    squadIds: string[];
    coachNote: string;
    ageGroup: AgeGroup;
    opponent: string;
    isHome: boolean;
    matchTitle: string;
    matchVideo: string;
    keyframes: Keyframe[];
}

export interface Prospect {
    uid: string;
    id: string;
    numericId: number | null;
    displayName: string;
    jerseyNo: number;
    club: string;
    ageGroup: AgeGroup;
    matchId: string;
    matchTitle: string;
    matchDate: string;
    position: PositionType;
    birthQuarter: "Q1" | "Q2" | "Q3" | "Q4";
    bioBandingBonus: boolean;
    minutesPlayed: number;
    prospektScore: number;
    metrics: {
        scansPerTouch: number;
        pressResistancePct: number;
        positiveXt: number;
        topSpeedKmh: number;
        distanceM: number;
        progressivePassPct: number;
        highSpeedSprints: number;
        ballRecoveries: number;
    };
    anomalies: string[];
}

const FIRST_NAMES = [
    "Arda", "Kerem", "Emirhan", "Efe", "Yusuf", "Mert", "Kaan", "Barış", "Doruk", "Alp",
    "Toprak", "Rüzgar", "Deniz", "Kuzey", "Yiğit", "Ozan", "Tuna", "Bora", "Ali", "Can",
    "Berk", "Eren", "Hakan", "İsmail", "Selim", "Tarık", "Umut", "Volkan", "Zeki", "Atakan",
];

const LAST_NAMES = [
    "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir",
    "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek",
    "Polat", "Korkmaz", "Özsoy", "Güler", "Tekin", "Karahan", "Bilir", "Turan", "Aksoy", "Sarı",
];

const OPPONENTS = [
    "Beşiktaş", "Galatasaray", "Trabzonspor", "Altınordu", "Bursaspor", "Gençlerbirliği",
    "Göztepe", "Kasımpaşa", "Başakşehir", "Antalyaspor", "Konyaspor", "Samsunspor",
    "Kocaelispor", "Sakaryaspor", "Pendikspor",
];

const COACHES: Record<AgeGroup, string> = {
    U14: "Semih Şentürk",
    U15: "Volkan Balcı",
    U16: "Tayfun Türkmen",
    U17: "Zeki Murat Göle",
    U19: "Sedat Karabük",
};

const VENUES_HOME = [
    "Dereağzı Lefter Küçükandonyadis Tesisleri • Saha 1",
    "Dereağzı Lefter Küçükandonyadis Tesisleri • Saha 2",
    "Fenerbahçe Akademi Sahası • Dereağzı",
];

const VENUES_AWAY = [
    "Ümraniye Nevzat Demir Tesisleri",
    "Florya Metin Oktay Tesisleri",
    "Kadir Has / Akademi Deplasman Sahası",
    "Altınordu İsmet Yılmaz Tesisleri",
];

const WEATHER_OPTIONS: WeatherInfo["condition"][] = [
    "Açık / Güneşli",
    "Parçalı Bulutlu",
    "Kapalı",
    "Hafif Yağmurlu",
    "Rüzgarlı",
];

export const AGE_GROUPS: AgeGroup[] = ["U14", "U15", "U16", "U17", "U19"];
export const POSITIONS: PositionType[] = ["Stoper", "Orta Saha", "Kanat", "Forvet", "Bek"];
const QUARTERS: Array<"Q1" | "Q2" | "Q3" | "Q4"> = ["Q1", "Q2", "Q3", "Q4"];

function seededRand(seed: number): number {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
}


export function buildRealisticDemoData(): {
    matches: MatchSession[];
    prospects: Prospect[];
    initialSquad: SquadPlayer[];
} {
    const matches: MatchSession[] = [];
    const prospects: Prospect[] = [];
    const initialSquad: SquadPlayer[] = [];
    const baseDate = new Date("2026-12-06T12:00:00Z");

    // Her yaş grubu için 10'ar kişilik sabit sezon kadro havuzu (50 oyuncu)
    AGE_GROUPS.forEach((age, aIdx) => {
        for (let sIdx = 0; sIdx < 10; sIdx++) {
            const fullName = `${FIRST_NAMES[(aIdx * 6 + sIdx) % FIRST_NAMES.length]} ${LAST_NAMES[(aIdx * 4 + sIdx * 2) % LAST_NAMES.length]
                }`;
            initialSquad.push({
                id: `sq-${age.toLowerCase()}-${sIdx + 1}`,
                name: fullName,
                jerseyNo: ((sIdx * 7 + aIdx * 3) % 88) + 2,
                position: POSITIONS[sIdx % POSITIONS.length],
                ageGroup: age,
                isStarter: sIdx < 7,
            });
        }
        void seededRand(aIdx + 1);
    });

    for (let mIdx = 0; mIdx < 30; mIdx++) {
        const dayBucket = Math.floor(mIdx / 5); // 0..5 -> 6 ayrı tarih, her birinde 5 maç
        const d = new Date(baseDate);
        d.setUTCDate(baseDate.getUTCDate() - dayBucket * 3);
        const matchDate = d.toISOString().slice(0, 10);
        const ageGroup = AGE_GROUPS[mIdx % AGE_GROUPS.length];
        const opponent = OPPONENTS[(mIdx * 3 + 1) % OPPONENTS.length];
        const isHome = mIdx % 2 === 0;
        const matchId = `fb-${ageGroup.toLowerCase()}-${matchDate}-${mIdx + 1}`;
        const matchTitle = isHome
            ? `Fenerbahçe ${ageGroup} vs ${opponent} ${ageGroup}`
            : `${opponent} ${ageGroup} vs Fenerbahçe ${ageGroup}`;
        const matchVideo = `fb_${ageGroup.toLowerCase()}_${opponent.toLowerCase()}_${matchDate.replace(/-/g, "")}.mp4`;

        const hour = 11 + (mIdx % 5);
        const minute = mIdx % 2 === 0 ? "00" : "30";
        const kickoffTime = `${String(hour).padStart(2, "0")}:${minute}`;

        const venue = isHome
            ? VENUES_HOME[mIdx % VENUES_HOME.length]
            : `${VENUES_AWAY[mIdx % VENUES_AWAY.length]} (${opponent})`;

        const cond = WEATHER_OPTIONS[mIdx % WEATHER_OPTIONS.length];
        const temp = Math.round(9 + seededRand(mIdx + 700) * 14);
        const pitchCondition: WeatherInfo["pitchCondition"] =
            cond === "Hafif Yağmurlu"
                ? "Nemli Doğal Çim"
                : mIdx % 6 === 0
                    ? "Sentetik Zemin"
                    : "Kuru Doğal Çim";

        const groupSquad = initialSquad.filter((sp) => sp.ageGroup === ageGroup);
        const squadIds = groupSquad.slice(0, 8).map((sp) => sp.id);

        matches.push({
            id: matchId,
            matchDate,
            kickoffTime,
            venue,
            coachName: COACHES[ageGroup],
            weather: {
                condition: cond,
                temperatureC: temp,
                pitchCondition,
                note:
                    cond === "Hafif Yağmurlu"
                        ? "Top hızı artabilir, kısa pas tercihleri izlendi."
                        : "Standart antrenman/maç zemini.",
            },
            squadIds,
            coachNote: `${ageGroup} blok geçişleri ve dar alanda baskıdan çıkış kurgusu test edildi.`,
            ageGroup,
            opponent,
            isHome,
            matchTitle,
            matchVideo,
            keyframes: [],
        });

        for (let pIdx = 0; pIdx < 5; pIdx++) {
            const globalSeed = (mIdx + 1) * 100 + (pIdx + 1) * 17;
            const r1 = seededRand(globalSeed + 1);
            const r2 = seededRand(globalSeed + 2);
            const r3 = seededRand(globalSeed + 3);
            const r4 = seededRand(globalSeed + 4);
            const r5 = seededRand(globalSeed + 5);
            const r6 = seededRand(globalSeed + 6);
            const r7 = seededRand(globalSeed + 7);
            const r8 = seededRand(globalSeed + 8);

            const squadMember = groupSquad[pIdx % groupSquad.length];
            const displayName =
                squadMember?.name ??
                `${FIRST_NAMES[(mIdx * 5 + pIdx) % FIRST_NAMES.length]} ${LAST_NAMES[(mIdx * 7 + pIdx * 3 + 4) % LAST_NAMES.length]
                }`;
            const position = squadMember?.position ?? POSITIONS[(pIdx + mIdx) % POSITIONS.length];
            const jerseyNo = squadMember?.jerseyNo ?? ((pIdx * 11 + mIdx * 3) % 88) + 2;
            const birthQuarter = QUARTERS[(mIdx * 3 + pIdx * 2) % QUARTERS.length];

            const minutesPlayed = Math.round(55 + r1 * 35);
            const topSpeedKmh = Number((25.4 + r2 * 7.4).toFixed(1));
            const distanceM = Math.round(6800 + r3 * 3600);
            const pressResistancePct = Number((68.0 + r4 * 26.5).toFixed(1));
            const positiveXt = Number((0.06 + r5 * 0.46).toFixed(3));
            const scansPerTouch = Number((1.15 + r6 * 1.45).toFixed(2));
            const progressivePassPct = Number((64.0 + r7 * 28.0).toFixed(1));
            const highSpeedSprints = Math.round(9 + r8 * 22);
            const ballRecoveries = Math.round(4 + r3 * 13);

            const bioBandingBonus =
                (birthQuarter === "Q3" || birthQuarter === "Q4") &&
                (pressResistancePct >= 82 || scansPerTouch >= 1.9);

            const prospektScore = Number(
                Math.min(
                    97.8,
                    Math.max(
                        71.0,
                        56 +
                        (topSpeedKmh - 25) * 1.4 +
                        (pressResistancePct - 65) * 0.35 +
                        positiveXt * 22 +
                        (scansPerTouch - 1.0) * 4.5 +
                        (bioBandingBonus ? 2.4 : 0)
                    )
                ).toFixed(1)
            );

            const anomalies: string[] = [];
            if (scansPerTouch >= 2.15) anomalies.push(`Çevre Tarama (${scansPerTouch}/dok.)`);
            if (pressResistancePct >= 86) anomalies.push(`Baskı Direnci (%${pressResistancePct})`);
            if (positiveXt >= 0.34) anomalies.push(`İleri Tehlike (+${positiveXt} xT)`);
            if (topSpeedKmh >= 30.8) anomalies.push(`Maks. Sprint (${topSpeedKmh} km/s)`);
            if (progressivePassPct >= 84) anomalies.push(`İleri Pas (%${progressivePassPct})`);
            if (anomalies.length === 0) anomalies.push(`Top Kazanma (${ballRecoveries} aksiyon)`);

            prospects.push({
                uid: `${matchId}-p${pIdx + 1}`,
                id: `FB-${ageGroup}-${1000 + mIdx * 10 + pIdx + 1}`,
                numericId: null,
                displayName,
                jerseyNo,
                club: `Fenerbahçe ${ageGroup}`,
                ageGroup,
                matchId,
                matchTitle,
                matchDate,
                position,
                birthQuarter,
                bioBandingBonus,
                minutesPlayed,
                prospektScore,
                metrics: {
                    scansPerTouch,
                    pressResistancePct,
                    positiveXt,
                    topSpeedKmh,
                    distanceM,
                    progressivePassPct,
                    highSpeedSprints,
                    ballRecoveries,
                },
                anomalies: anomalies.slice(0, 2),
            });
        }
    }

    return { matches, prospects, initialSquad };
}
