#!/usr/bin/env python3
"""Build a small, headline-only DailyNest news index from Google News RSS feeds."""
from __future__ import annotations
import json
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "news.json"
USER_AGENT = "DailyNestNewsFeed/1.0 (+https://thedailynest.github.io/daily-life-hub/)"

FEEDS = [
    ("india", "India", "en", "India latest news"),
    ("india", "भारत", "hi", "भारत की ताज़ा खबरें"),
    ("world", "World", "en", "World news"),
    ("world", "दुनिया", "hi", "दुनिया की खबरें"),
    ("mp", "Madhya Pradesh", "en", "Madhya Pradesh news"),
    ("mp", "मध्य प्रदेश", "hi", "मध्य प्रदेश समाचार"),
    ("education", "Education", "en", "India education exam results admissions"),
    ("education", "शिक्षा", "hi", "भारत शिक्षा परीक्षा परिणाम प्रवेश"),
    ("jobs", "Jobs & Careers", "en", "India jobs recruitment government vacancy"),
    ("jobs", "नौकरी", "hi", "भारत सरकारी नौकरी भर्ती रोजगार"),
    ("technology", "Technology", "en", "India technology science artificial intelligence"),
    ("technology", "तकनीक", "hi", "भारत तकनीक विज्ञान कृत्रिम बुद्धिमत्ता"),
    ("business", "Business & Finance", "en", "India business economy banking finance"),
    ("business", "व्यापार", "hi", "भारत व्यापार अर्थव्यवस्था बैंकिंग"),
    ("sports", "Sports", "en", "India sports cricket"),
    ("sports", "खेल", "hi", "भारत खेल क्रिकेट"),
]

def clean_text(value: str) -> str:
    value = re.sub(r"<[^>]+>", " ", value or "")
    value = re.sub(r"&(?:amp|lt|gt|quot|apos);", " ", value)
    return re.sub(r"\s+", " ", value).strip()

def parse_date(value: str) -> str:
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    except Exception:
        return ""

def fetch_feed(category: str, label: str, language: str, query: str):
    params = {
        "q": f"{query} when:2d",
        "hl": "hi" if language == "hi" else "en-IN",
        "gl": "IN",
        "ceid": "IN:hi" if language == "hi" else "IN:en",
    }
    url = "https://news.google.com/rss/search?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/xml, text/xml"})
    with urllib.request.urlopen(req, timeout=25) as response:
        raw = response.read()
    root = ET.fromstring(raw)
    channel = root.find("channel")
    if channel is None:
        return []
    items = []
    for node in channel.findall("item")[:14]:
        title = clean_text(node.findtext("title", ""))
        link = (node.findtext("link", "") or "").strip()
        if not title or not link.startswith("https://"):
            continue
        source_node = node.find("source")
        source = clean_text(source_node.text or "") if source_node is not None else "Google News"
        published = parse_date(node.findtext("pubDate", ""))
        items.append({
            "title": title,
            "url": link,
            "source": source or "Google News",
            "published": published,
            "category": category,
            "language": language,
        })
    return items

def main():
    collected = []
    successes = 0
    errors = []
    for category, label, language, query in FEEDS:
        try:
            rows = fetch_feed(category, label, language, query)
            successes += 1
            collected.extend(rows)
            time.sleep(0.25)
        except Exception as exc:
            errors.append(f"{label}/{language}: {type(exc).__name__}")

    if successes == 0 or not collected:
        raise SystemExit("No news feeds could be read; keeping the previous news.json. " + "; ".join(errors))

    unique = {}
    for item in collected:
        key = re.sub(r"\W+", " ", item["title"].lower()).strip()
        if key and key not in unique:
            unique[key] = item
    items = list(unique.values())
    items.sort(key=lambda item: item.get("published", ""), reverse=True)
    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "provider": "Google News RSS",
        "items": items[:180],
        "feedErrors": errors,
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(payload['items'])} headlines from {successes}/{len(FEEDS)} feeds.")

if __name__ == "__main__":
    main()
