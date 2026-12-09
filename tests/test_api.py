import json
import random
import unittest
from pathlib import Path

from app import create_app
from backend.catalogue import COURSES, Catalogue, choose_course

ROOT = Path(__file__).resolve().parents[1]


class FlaskApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalogue = Catalogue(ROOT)
        cls.app = create_app(cls.catalogue)
        cls.app.config["TESTING"] = True

    def setUp(self):
        self.client = self.app.test_client()

    def post(self, path, body):
        return self.client.post(path, json=body)

    def test_catalogue_reads_real_data_and_matches_legacy_chart_keys(self):
        data = self.client.get("/api/catalog").get_json()
        songs = json.loads((ROOT / "music.json").read_text(encoding="utf-8-sig"))
        expected = {str(s["id"]) + ":" + d for s in songs if not s.get("we_kanji")
                    for d in ("bas", "adv", "exp", "mas", "ult") if s.get("lev_" + d)}
        self.assertEqual({c["key"] for c in data["charts"]}, expected)
        self.assertEqual(data["runtime"], "python-flask")
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        self.assertEqual(data["courses"][0]["levels"], ["10", "10+", "11"])
        flower = next(c for c in data["charts"] if c["title"] == "FLOWER" and c["difficulty"] == "MASTER")
        self.assertEqual(flower["videoId"], "PLSPNlqZIFA")
        self.assertIsInstance(flower["constant"], (int, float))

    def test_six_courses_600_draws_match_each_slot(self):
        for course in COURSES:
            for _ in range(100):
                response = self.post("/api/draw", {"courseId": course["id"]})
                self.assertEqual(response.status_code, 200)
                result = response.get_json()
                self.assertEqual([c["level"] for c in result["selected"]], course["levels"])

    def test_unique_excludes_same_song_across_difficulties_and_draws(self):
        first = self.post("/api/draw", {"courseId": "1", "settings": {"unique": True}}).get_json()["selected"]
        second = self.post("/api/draw", {"courseId": "1", "settings": {"unique": True},
                                        "history": [c["key"] for c in first]}).get_json()["selected"]
        self.assertEqual(len({c["songId"] for c in first}), 3)
        self.assertFalse({c["songId"] for c in first} & {c["songId"] for c in second})

    def test_default_allows_repetition_even_with_exhausted_history(self):
        history = list(self.catalogue.by_key)
        response = self.post("/api/draw", {"courseId": "1", "history": history})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.get_json()["selected"]), 3)
        body = {"courseId": "1", "history": history, "settings": {"unique": True}}
        self.assertFalse(self.post("/api/pool", body).get_json()["available"])
        response = self.post("/api/draw", body)
        self.assertEqual(response.status_code, 409)
        self.assertIsNone(response.get_json()["selected"])

    def test_custom_filter_and_no_results(self):
        settings = {"difficulties": ["MASTER"], "min": "13", "max": "14+",
                    "genre": "", "query": "", "unique": False}
        body = {"courseId": "custom", "settings": settings}
        summary = self.post("/api/pool", body).get_json()
        self.assertTrue(summary["available"])
        self.assertLessEqual(len(summary["preview"]), 100)
        selected = self.post("/api/draw", body).get_json()["selected"]
        self.assertEqual(len(selected), 1)
        self.assertEqual(selected[0]["difficulty"], "MASTER")
        self.assertTrue(13 <= selected[0]["rank"] <= 14.5)
        settings["query"] = "no-such-track-0000000"
        self.assertEqual(self.post("/api/pool", body).get_json()["counts"], [0])
        self.assertEqual(self.post("/api/draw", body).status_code, 409)

    def test_validation_and_http_errors(self):
        bad = [{"courseId": "unknown"}, {"settings": {"unique": "false"}},
               {"history": [{}]}, {"courseId": "custom", "settings": {"difficulties": ["oops"]}},
               {"courseId": "custom", "settings": {"min": "15", "max": "10"}},
               {"courseId": "custom", "settings": {"query": "x" * 201}}, []]
        for body in bad:
            with self.subTest(body=body):
                response = self.post("/api/draw", body)
                self.assertEqual(response.status_code, 400)
                self.assertIn("error", response.get_json())
        self.assertEqual(self.client.post("/api/draw", data="not-json", content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post("/api/draw", data="text").status_code, 415)
        self.assertEqual(self.client.get("/api/draw").status_code, 405)
        self.assertEqual(self.client.post("/api/draw", data="x" * (2 * 1024 * 1024 + 1),
                                          content_type="application/json").status_code, 413)

    def test_only_public_frontend_files_are_served(self):
        for path in ("/", "/app.js", "/video-links.js", "/style.css", "/assets/penguin-1-cutout.png"):
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200, path)
        for path in ("/app.py", "/engine.js", "/requirements.txt", "/.env", "/.git/config", "/assets/../app.py"):
            self.assertEqual(self.client.get(path).status_code, 404, path)

    def test_backtracking_does_not_misreport_overlapping_pools(self):
        a, b, c = {"songId": "a"}, {"songId": "b"}, {"songId": "c"}
        self.assertEqual(choose_course([[a, b], [a], [c]], True), [b, a, c])
        self.assertIsNone(choose_course([[a], [a], [c]], True))
        self.assertEqual(choose_course([[a], [a], [c]], False, random.Random(1)), [a, a, c])


if __name__ == "__main__":
    unittest.main()
