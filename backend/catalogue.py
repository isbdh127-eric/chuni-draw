"""從資料檔建立曲庫；所有正式版抽選都在 Python 執行。"""

import html
import json
import math
import random
import re
from pathlib import Path


DIFFICULTIES = [
    {"key": "bas", "name": "BASIC", "color": "#75dc91"},
    {"key": "adv", "name": "ADVANCED", "color": "#ffc76c"},
    {"key": "exp", "name": "EXPERT", "color": "#ff858f"},
    {"key": "mas", "name": "MASTER", "color": "#c19bff"},
    {"key": "ult", "name": "ULTIMA", "color": "#ff739e"},
]
COURSES = [
    {"id": "1", "name": "Class 1（Ⅰ）", "levels": ["10", "10+", "11"]},
    {"id": "2", "name": "Class 2（Ⅱ）", "levels": ["11+", "12", "12+"]},
    {"id": "3", "name": "Class 3（Ⅲ）", "levels": ["12+", "13", "13+"]},
    {"id": "4", "name": "Class 4（Ⅳ）", "levels": ["13+", "14", "14+"]},
    {"id": "5", "name": "Class 5（Ⅴ）", "levels": ["14", "14+", "15"]},
    {"id": "infinity", "name": "Class ∞", "levels": ["14+", "15", "15+"]},
]


class InvalidSelection(ValueError):
    """呼叫端傳入無效的抽選條件。"""


def level_rank(level):
    """顯示等級的排序用值；不是譜面定數。"""
    return int(level.rstrip("+")) + (0.5 if level.endswith("+") else 0)


def choose_course(pools, unique=False, rng=None):
    """一次回傳完整三首；有重複限制時用回溯避免誤判無歌可抽。"""
    if len(pools) != 3 or any(not pool for pool in pools):
        return None
    candidates = [list(pool) for pool in pools]
    if rng is not None:
        for pool in candidates:
            rng.shuffle(pool)
    selected, used = [], set()

    def choose(track):
        if track == 3:
            return True
        for chart in candidates[track]:
            if unique and chart["songId"] in used:
                continue
            selected.append(chart)
            if unique:
                used.add(chart["songId"])
            if choose(track + 1):
                return True
            selected.pop()
            if unique:
                used.remove(chart["songId"])
        return False

    return selected if choose(0) else None


class Catalogue:
    def __init__(self, root: Path):
        songs = json.loads((root / "music.json").read_text(encoding="utf-8-sig"))
        wrapper = (root / "chart-details.js").read_text(encoding="utf-8-sig")
        match = re.fullmatch(r"\s*window\.CHUNI_DETAILS\s*=\s*(\{.*\});\s*", wrapper, re.S)
        if not match:
            raise ValueError("chart-details.js 格式不正確，請重新產生資料")
        details = json.loads(match.group(1))  # 只解析 JSON，不執行 JavaScript。
        self.charts = []
        seen = set()
        for song in songs:
            if song.get("we_kanji"):
                continue
            for difficulty in DIFFICULTIES:
                level = str(song.get("lev_" + difficulty["key"], ""))
                key = str(song["id"]) + ":" + difficulty["key"]
                if key in seen or not re.fullmatch(r"\d+\+?", level):
                    continue
                seen.add(key)
                detail = details.get(key, {})
                constant = detail.get("constant")
                if type(constant) not in (int, float) or not math.isfinite(constant):
                    constant = None
                video = detail.get("videoId", "")
                image = song.get("image", "")
                self.charts.append({
                    "key": key, "songId": str(song["id"]),
                    "title": html.unescape(song["title"]),
                    "artist": html.unescape(song["artist"]), "genre": song["catname"],
                    "image": image if isinstance(image, str) and re.fullmatch(r"[a-fA-F0-9]+\.jpg", image) else None,
                    "difficulty": difficulty["name"], "color": difficulty["color"],
                    "level": level, "rank": level_rank(level), "constant": constant,
                    "videoId": video if isinstance(video, str) and re.fullmatch(r"[\w-]{11}", video, re.ASCII) else None,
                    "videoSpeed": detail.get("speed") if detail.get("speed") in ("9.0", "8.0") else None,
                })
        self.by_key = {chart["key"]: chart for chart in self.charts}
        self.levels = sorted({c["level"] for c in self.charts}, key=level_rank)
        self.genres = sorted({c["genre"] for c in self.charts})
        self.rng = random.SystemRandom()

    def metadata(self):
        return {"runtime": "python-flask", "charts": self.charts,
                "courses": COURSES, "difficulties": DIFFICULTIES,
                "levels": self.levels, "genres": self.genres}

    def prepare(self, payload):
        if not isinstance(payload, dict):
            raise InvalidSelection("請提供 JSON 物件。")
        course_id = payload.get("courseId", "1")
        if not isinstance(course_id, str):
            raise InvalidSelection("段位格式不正確。")
        course = next((c for c in COURSES if c["id"] == course_id), None)
        if not course and course_id != "custom":
            raise InvalidSelection("找不到指定的段位。")
        settings = payload.get("settings", {})
        if not isinstance(settings, dict):
            raise InvalidSelection("篩選條件格式不正確。")
        unique = settings.get("unique", False)
        if type(unique) is not bool:
            raise InvalidSelection("不重複設定必須是布林值。")
        history = payload.get("history", [])
        if not isinstance(history, list) or len(history) > 50000 or any(
            not isinstance(k, str) or len(k) > 64 for k in history
        ):
            raise InvalidSelection("抽選紀錄格式不正確或數量過多。")
        used = {self.by_key[k]["songId"] for k in history if k in self.by_key} if unique else set()

        if course:
            all_charts = [dict(chart, track=i + 1) for i, level in enumerate(course["levels"])
                          for chart in self.charts if chart["level"] == level]
            pools = [[c for c in self.charts if c["level"] == level and c["songId"] not in used]
                     for level in course["levels"]]
            available = choose_course(pools, unique) is not None
            message = "" if available else "無法組成三首歌曲，請清除紀錄或關閉不重複抽選。"
        else:
            difficulties = settings.get("difficulties", ["MASTER"])
            valid_names = {d["name"] for d in DIFFICULTIES}
            if (not isinstance(difficulties, list) or len(difficulties) > 5
                    or any(not isinstance(d, str) or d not in valid_names for d in difficulties)):
                raise InvalidSelection("譜面難度格式不正確。")
            minimum, maximum = settings.get("min", "13"), settings.get("max", "14+")
            if minimum not in self.levels or maximum not in self.levels:
                raise InvalidSelection("請選擇有效的等級。")
            if level_rank(minimum) > level_rank(maximum):
                raise InvalidSelection("最低等級不能大於最高等級。")
            genre, query = settings.get("genre", ""), settings.get("query", "")
            if not isinstance(genre, str) or (genre and genre not in self.genres):
                raise InvalidSelection("歌曲分類不正確。")
            if not isinstance(query, str) or len(query) > 200:
                raise InvalidSelection("關鍵字最多 200 字。")
            query = query.strip().casefold()
            all_charts = [c for c in self.charts if c["difficulty"] in difficulties
                          and level_rank(minimum) <= c["rank"] <= level_rank(maximum)
                          and (not genre or c["genre"] == genre)
                          and (not query or query in (c["title"] + " " + c["artist"]).casefold())]
            pools = [[c for c in all_charts if c["songId"] not in used]]
            available = bool(pools[0])
            message = ("" if available else "請至少選擇一種譜面難度。" if not difficulties
                       else "沒有符合條件的譜面，請調整條件或清除紀錄。")
        return course, unique, pools, {
            "course": course, "counts": [len(pool) for pool in pools],
            "total": len(all_charts), "preview": all_charts[:100],
            "available": available, "message": message,
        }

    def pool(self, payload):
        return self.prepare(payload)[3]

    def draw(self, payload):
        course, unique, pools, summary = self.prepare(payload)
        selected = choose_course(pools, unique, self.rng) if course else (
            [self.rng.choice(pools[0])] if pools[0] else None)
        return {"course": course, "selected": selected, "message": summary["message"]}
