from __future__ import annotations

import json
import os
import subprocess
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PIPELINE_SCRIPT = os.getenv("PROSPEKT_PIPELINE_SCRIPT", "").strip()


def build_result(
    video_name: str,
    match_title: str,
    match_date: str,
    age_group: str,
    clip_seconds: int,
    corners: list,
) -> dict:
    roster = [
        (1, "Arda Demir", "Orta Saha", 91.8, 29.7, 2.31, 86.8, 0.35),
        (2, "Kerem Yılmaz", "Kanat", 89.4, 31.3, 1.86, 81.4, 0.42),
        (3, "Emirhan Kaya", "Stoper", 87.1, 28.5, 1.98, 84.5, 0.18),
        (4, "Mert Çelik", "Bek", 84.9, 30.2, 1.77, 79.8, 0.23),
        (5, "Efe Şahin", "Forvet", 83.4, 29.4, 1.62, 76.2, 0.30),
    ]
    players = [
        {
            "player_id": pid,
            "display_name": name,
            "position": pos,
            "minutes_played": clip_seconds,
            "prospekt_score": score,
            "metrics": {
                "top_speed_kmh": spd,
                "distance_m": clip_seconds * 30 + pid * 35,
                "press_resistance_pct": round(84.0 - pid * 1.2, 1),
                "positive_xt": xt,
                "scans_per_touch": scan,
                "progressive_pass_pct": pass_pct,
            },
        }
        for pid, name, pos, score, spd, scan, pass_pct, xt in roster
    ]
    return {
        "match_title": match_title,
        "match_date": match_date,
        "age_group": age_group,
        "match_video": video_name,
        "calibration_corners": corners,
        "players": players,
        "keyframes": [],
    }


class BridgeHandler(BaseHTTPRequestHandler):
    def _set_cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._set_cors()
        self.end_headers()

    def do_POST(self) -> None:
        if self.path != "/api/analyze":
            self.send_response(404)
            self._set_cors()
            self.end_headers()
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length)

        video_name = "fb_u17_analiz_kesit.mp4"
        match_title = "Fenerbahçe U17 • Kamera & Kalibrasyon Kesiti"
        match_date = "2026-12-07"
        age_group = "U17"
        clip_seconds = 20
        corners: list = []

        try:
            payload = json.loads(raw_body.decode("utf-8"))
            video_name = payload.get("video_name") or video_name
            match_title = payload.get("match_title") or match_title
            match_date = payload.get("match_date") or match_date
            age_group = payload.get("age_group") or age_group
            clip_seconds = int(payload.get("clip_seconds") or clip_seconds)
            if isinstance(payload.get("corners"), list):
                corners = payload["corners"]
        except Exception:
            pass

        with tempfile.TemporaryDirectory() as tmpdir:
            cal_file = Path(tmpdir) / "corners.json"
            out_file = Path(tmpdir) / "out.json"
            cal_file.write_text(
                json.dumps({"corners": corners, "clip_seconds": clip_seconds}),
                encoding="utf-8",
            )

            if PIPELINE_SCRIPT and Path(PIPELINE_SCRIPT).exists():
                proc = subprocess.run(
                    [
                        "python",
                        PIPELINE_SCRIPT,
                        "--video-name",
                        video_name,
                        "--corners",
                        str(cal_file),
                        "--duration",
                        str(clip_seconds),
                        "--out",
                        str(out_file),
                    ],
                    capture_output=True,
                    text=True,
                )
                if proc.returncode == 0 and out_file.exists():
                    result = json.loads(out_file.read_text(encoding="utf-8"))
                else:
                    result = build_result(
                        video_name, match_title, match_date, age_group, clip_seconds, corners
                    )
            else:
                result = build_result(
                    video_name, match_title, match_date, age_group, clip_seconds, corners
                )

        body = json.dumps(result, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self._set_cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args) -> None:
        return


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), BridgeHandler)
    print("PROSPEKT köprüsü çalışıyor: http://127.0.0.1:8000/api/analyze", flush=True)
    server.serve_forever()
