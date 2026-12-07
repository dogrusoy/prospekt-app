interface ClubStyle {
    bg: string;
    border: string;
    text: string;
    code: string;
}

const CLUB_STYLES: Record<string, ClubStyle> = {
    Fenerbahçe: { bg: "#0f295a", border: "#facc15", text: "#facc15", code: "FB" },
    Beşiktaş: { bg: "#18181b", border: "#f4f4f5", text: "#ffffff", code: "BJK" },
    Galatasaray: { bg: "#7f1d1d", border: "#fbbf24", text: "#fbbf24", code: "GS" },
    Trabzonspor: { bg: "#581c2c", border: "#38bdf8", text: "#7dd3fc", code: "TS" },
    Altınordu: { bg: "#172554", border: "#ef4444", text: "#fca5a5", code: "ALT" },
    Bursaspor: { bg: "#064e3b", border: "#ffffff", text: "#ecfdf5", code: "BRS" },
    Gençlerbirliği: { bg: "#450a0a", border: "#dc2626", text: "#fca5a5", code: "GB" },
    Göztepe: { bg: "#713f12", border: "#dc2626", text: "#fde047", code: "GÖZ" },
    Kasımpaşa: { bg: "#1e3a8a", border: "#ffffff", text: "#ffffff", code: "KAS" },
    Başakşehir: { bg: "#1e293b", border: "#f97316", text: "#fdba74", code: "İBF" },
    Antalyaspor: { bg: "#7f1d1d", border: "#ffffff", text: "#ffffff", code: "ANT" },
    Konyaspor: { bg: "#065f46", border: "#ffffff", text: "#ffffff", code: "KON" },
    Samsunspor: { bg: "#7f1d1d", border: "#f8fafc", text: "#fecaca", code: "SAM" },
    Kocaelispor: { bg: "#064e3b", border: "#eab308", text: "#fde047", code: "KOC" },
    Sakaryaspor: { bg: "#064e3b", border: "#ffffff", text: "#ffffff", code: "SAK" },
    Pendikspor: { bg: "#7f1d1d", border: "#1d4ed8", text: "#ffffff", code: "PEN" },
};

export default function ClubBadge({
    clubName,
    size = "md",
}: {
    clubName: string;
    size?: "sm" | "md";
}) {
    const style = CLUB_STYLES[clubName] ?? {
        bg: "#1e293b",
        border: "#94a3b8",
        text: "#e2e8f0",
        code: clubName.slice(0, 2).toUpperCase(),
    };

    const dims = size === "sm" ? "h-6 w-6 text-[9px]" : "h-8 w-8 text-[10px]";

    return (
        <span
            title={clubName}
            style={{
                backgroundColor: style.bg,
                borderColor: style.border,
                color: style.text,
            }}
            className={`inline-flex shrink-0 items-center justify-center rounded-lg border font-extrabold tracking-tight select-none ${dims}`}
        >
            {style.code}
        </span>
    );
}
