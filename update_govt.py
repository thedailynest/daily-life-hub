#!/usr/bin/env python3
"""Build govt-updates.json: headline-only links for schemes, scholarships, jobs and results (Google News RSS)."""
from __future__ import annotations
import json, re, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from update_news import clean_text, parse_date, USER_AGENT

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "govt-updates.json"
FEEDS = [
    ("schemes", "en", "government scheme yojana India apply eligibility"),
    ("schemes", "hi", "सरकारी योजना आवेदन पात्रता"),
    ("scholarship", "en", "scholarship application last date India"),
    ("scholarship", "hi", "छात्रवृत्ति आवेदन अंतिम तिथि"),
    ("jobs", "en", "government recruitment notification last date vacancy"),
    ("jobs", "hi", "सरकारी भर्ती नोटिफिकेशन अंतिम तिथि"),
    ("results", "en", "result OR admit card recruitment exam India"),
    ("results", "hi", "रिजल्ट एडमिट कार्ड भर्ती परीक्षा"),
    ("mp", "en", "Madhya Pradesh yojana OR vacancy OR MPESB"),
    ("mp", "hi", "मध्य प्रदेश योजना भर्ती"),
]
PER_CATEGORY = 25

def fetch(category, language, query):
    params = {"q": f"{query} when:7d", "hl": "hi" if language == "hi" else "en-IN", "gl": "IN",
              "ceid": "IN:hi" if language == "hi" else "IN:en"}
    url = "https://news.google.com/rss/search?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/xml, text/xml"})
    with urllib.request.urlopen(req, timeout=25) as r:
        root = ET.fromstring(r.read())
    channel = root.find("channel")
    rows = []
    if channel is None:
        return rows
    for node in channel.findall("item")[:15]:
        title = clean_text(node.findtext("title", ""))
        link = (node.findtext("link", "") or "").strip()
        if not title or not link.startswith("https://"):
            continue
        src = node.find("source")
        rows.append({"title": title, "url": link,
                     "source": (clean_text(src.text or "") if src is not None else "") or "Google News",
                     "published": parse_date(node.findtext("pubDate", "")),
                     "category": category, "language": language})
    return rows

def main():
    collected, errors, ok = [], [], 0
    for category, language, query in FEEDS:
        try:
            collected.extend(fetch(category, language, query)); ok += 1; time.sleep(0.25)
        except Exception as exc:
            errors.append(f"{category}/{language}: {type(exc).__name__}")
    if ok == 0 or not collected:
        raise SystemExit("No feeds readable; keeping previous govt-updates.json. " + "; ".join(errors))
    seen, per = set(), {}
    items = []
    for item in sorted(collected, key=lambda i: i.get("published", ""), reverse=True):
        key = re.sub(r"\W+", " ", item["title"].lower()).strip()
        if not key or key in seen:
            continue
        if per.get(item["category"], 0) >= PER_CATEGORY:
            continue
        seen.add(key); per[item["category"]] = per.get(item["category"], 0) + 1; items.append(item)
    payload = {"generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
               "provider": "Google News RSS", "items": items, "feedErrors": errors}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(items)} items from {ok}/{len(FEEDS)} feeds.")

if __name__ == "__main__":
    main()
