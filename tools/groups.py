"""Manage data/groups.yaml — the research groups shown on the world map.

Rules (as for the bibliography): nothing that can be looked up is typed by hand.
  * Each group has a website, which must load and mention every PI by surname (`check`).
  * The location comes from the institution's Wikidata entry (`wikidata: Q...`): coordinates (P625),
    city (P131 / P159 chain) and country (P17) are filled in by `coords`, never typed.
  * Research topics are not stored: the site derives them from the PIs' tracked papers.

Usage
-----
    python tools/groups.py find "Freie Universität Berlin"   # candidate Wikidata entries with coordinates
    python tools/groups.py coords                           # fill city/country/lat/lon from Wikidata
    python tools/groups.py check                            # websites load and name the PIs; locations match
    python tools/groups.py check --write                    # ... and record today's date as `checked`
"""
from __future__ import annotations

import argparse
import datetime as dt
import functools
import html
import json
import re
import ssl
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from qocsite.authors import PARTICLES, fold as _authors_fold  # noqa: E402

GROUPS = ROOT / "data" / "groups.yaml"
UA = "QOC-groups/1.0 (https://github.com/llorebaga/QOC; research-group directory)"
WD_API = "https://www.wikidata.org/w/api.php"
GENERATED = ["city", "country", "lat", "lon"]

COUNTRY_NAMES = {
    "People's Republic of China": "China",
    "Republic of Ireland": "Ireland",
}

# Wikidata P31 ("instance of") QIDs representing genuine cities / towns / settlements (verified via wbgetentities)
SETTLEMENT_P31 = {
    "Q515",       # city
    "Q1549591",   # big city
    "Q3957",      # town
    "Q5119",      # capital city
    "Q200250",    # metropolis
    "Q1637706",   # million city
    "Q174844",    # megacity
    "Q7930989",   # city or town
    "Q532",       # village
    "Q1093829",   # city in the United States
    "Q110071194", # city of Illinois
    "Q13218391",  # charter city of California
    "Q2974552",   # city in New Jersey
    "Q2911266",   # borough of New Jersey
    "Q498162",    # census-designated place in the United States
    "Q494721",    # city of Japan
    "Q484170",    # commune of France
    "Q262166",    # municipality in Germany
    "Q42744322",  # urban municipality in Germany
    "Q22865",     # independent city of Germany
    "Q747074",    # comune of Italy
    "Q2074737",   # municipality of Spain
    "Q667509",    # municipality of Austria
    "Q262882",    # statutory city of Austria
    "Q70208",     # municipality of Switzerland
    "Q2039348",   # municipality of the Netherlands
    "Q3184121",   # municipality of Brazil
    "Q127448",    # municipality of Sweden
    "Q12813115",  # urban area in Sweden
    "Q856076",    # municipality of Finland
    "Q13217644",  # municipality of Portugal
    "Q482821",    # metropolitan city of South Korea
    "Q7574799",   # Special City of Korea
    "Q748149",    # prefecture-level city of China
    "Q1208802",   # direct-administered municipality (China)
    "Q2225003",   # special municipality (Taiwan)
    "Q83020",     # provincial city (Taiwan)
    "Q5153359",   # municipality of the Czech Republic
    "Q15978299",  # municipality with town privileges in the Czech Republic
}

NON_CITY_P31 = {
    "Q4286337",   # city district
    "Q211690",    # London borough
    "Q137773",    # ward of Japan
    "Q5327704",   # special ward of Japan
    "Q123705",    # neighborhood
    "Q28575",     # county
    "Q47168",     # county of the United States
    "Q11812346",  # county of Illinois
    "Q1985797",   # municipal unit of Greece
    "Q3024240",   # historical country
    "Q35657",     # U.S. state
}

NON_CITY_DESC_RE = re.compile(
    r"^(?:[\w\s-]{0,30}\b)?(district|borough|ward|county|municipal unit|subdivision|neighborhood|neighbourhood|quarter|arrondissement|canton|prefecture|province|state|region|suburb)\b"
)

HEADER = """\
# Research groups on the QOC world map.
#
# Hand-written: id, name, pis, institution, wikidata (the institution's Wikidata id), website, arxiv_names (optional: other spellings
#   of a PI's name on arXiv, to link the right author page), note (optional), manual_check (optional: true when the
#   website blocks automated requests or needs JavaScript; it was then checked by hand in a browser on `checked`),
#   pin_location (optional: true when campus coordinates/city differ from the university HQ on Wikidata or Wikidata lacks P625).
# Generated — do not edit by hand (unless pin_location: true): city, country, lat, lon (python tools/groups.py coords)
#   and checked (python tools/groups.py check --write: the website loaded and named every PI on that date).
# Topics are not stored here: the site derives them from the PIs' papers in the tracker.
"""


try:
    import certifi
    SSL = ssl.create_default_context(cafile=certifi.where())
except ImportError:           # fall back to the system store
    SSL = ssl.create_default_context()


def get(url: str, params: dict | None = None, accept: str = "application/json") -> bytes:
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=45, context=SSL) as r:
                return r.read()
        except urllib.error.URLError as exc:
            if isinstance(exc.reason, ssl.SSLCertVerificationError) and "local issuer" in str(exc.reason):
                # some servers send an incomplete certificate chain; curl (system store) completes it — still verified
                return subprocess.run(["curl", "-sSL", "--max-time", "45", "-A", UA, "--", url],
                                      check=True, capture_output=True).stdout
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
    raise RuntimeError("unreachable")


def fold(s: str) -> str:
    return _authors_fold(s).lower()


def load() -> list[dict]:
    return yaml.safe_load(GROUPS.read_text(encoding="utf-8")) or [] if GROUPS.exists() else []


def save(groups: list[dict]) -> None:
    order = [
        "id", "name", "pis", "arxiv_names", "institution", "wikidata", "website", "note",
        "manual_check", "pin_location",
    ] + GENERATED + ["checked"]
    chunks = []
    for g in sorted(groups, key=lambda g: g["id"]):
        d = {k: g[k] for k in order if g.get(k) not in (None, "")}
        d.update({k: v for k, v in g.items() if k not in d and v not in (None, "")})
        chunks.append(yaml.safe_dump([d], allow_unicode=True, sort_keys=False, width=110).rstrip())
    GROUPS.write_text(HEADER + "\n" + "\n\n".join(chunks) + "\n", encoding="utf-8", newline="\n")


# ------------------------------------------------------------------ Wikidata
_ENTITY_CACHE: dict[str, dict] = {}


def entities(ids: list[str]) -> dict:
    missing = list(dict.fromkeys(i for i in ids if i and i not in _ENTITY_CACHE))
    for i in range(0, len(missing), 40):
        d = json.loads(get(WD_API, {"action": "wbgetentities", "ids": "|".join(missing[i:i + 40]), "format": "json",
                                    "props": "labels|descriptions|claims", "languages": "en"}))
        _ENTITY_CACHE.update(d.get("entities", {}))
        time.sleep(0.25)
    return {i: _ENTITY_CACHE[i] for i in ids if i in _ENTITY_CACHE}


def _is_settlement(pe: dict) -> bool:
    """Return True if Wikidata entity `pe` is a city/town/settlement (not a district, ward, borough, or county)."""
    p31 = {v["id"] for v in claim_values(pe, "P31") if isinstance(v, dict) and "id" in v}
    desc = pe.get("descriptions", {}).get("en", {}).get("value", "").lower()
    lbl = label(pe)
    # Explicitly reject sub-city districts/boroughs/counties/wards (even if also tagged Q515 like City of Westminster)
    if p31 & NON_CITY_P31:
        return False
    if lbl.startswith("City of ") and "london borough" in desc:
        return False
    if pe.get("id") == "Q23306":  # Greater London
        return True
    if p31 & SETTLEMENT_P31:
        return True
    head = desc.split(" in ", 1)[0]
    if re.search(r"\b(city|town|municipality|commune|capital|village)\b", head) and not NON_CITY_DESC_RE.search(head):
        return True
    return False


def _clean_city(name: str) -> str:
    """Normalize verbose Wikidata administrative suffixes on city labels."""
    s = name.strip()
    if s == "Greater London":
        return "London"
    if s.endswith(" Municipality"):
        s = s[: -len(" Municipality")]
    if s.endswith("-shi"):
        s = s[: -len("-shi")]
    return s


def prefetch_locations(qids: list[str]) -> None:
    """Batch-fetch institutions, countries, and up to 4 levels of P159/P276/P131 settlement chains."""
    frontier = list(dict.fromkeys(qids))
    ents = entities(frontier)
    extra: list[str] = []
    for e in ents.values():
        for prop in ("P17", "P159", "P276", "P131"):
            extra.extend(v["id"] for v in claim_values(e, prop) if isinstance(v, dict) and "id" in v)
    for _ in range(4):
        if not extra:
            break
        fetched = entities(extra)
        nxt: list[str] = []
        for pe in fetched.values():
            if not _is_settlement(pe):
                nxt.extend(v["id"] for v in claim_values(pe, "P131") if isinstance(v, dict) and "id" in v)
        extra = [i for i in dict.fromkeys(nxt) if i not in _ENTITY_CACHE]


def label(e: dict) -> str:
    return e.get("labels", {}).get("en", {}).get("value", "")


def claim_values(e: dict, prop: str) -> list:
    claims = [c for c in e.get("claims", {}).get(prop, []) if c.get("rank") != "deprecated"]
    preferred = [c for c in claims if c.get("rank") == "preferred"]
    chosen = preferred or claims
    vals = []
    for c in chosen:
        dv = c.get("mainsnak", {}).get("datavalue")
        if dv:
            vals.append(dv["value"])
    return vals


def qualifier_values(e: dict, prop: str, qual: str) -> list:
    vals = []
    for c in e.get("claims", {}).get(prop, []):
        if c.get("rank") == "deprecated":
            continue
        for q in (c.get("qualifiers") or {}).get(qual, []):
            dv = q.get("datavalue")
            if dv:
                vals.append(dv["value"])
    return vals


def _valid_qid(v) -> bool:
    return isinstance(v, str) and bool(re.fullmatch(r"Q\d+", v))


@functools.lru_cache(maxsize=None)
def location(qid: str) -> dict:
    """Coordinates, city and country of an institution, from Wikidata (true BFS over P159/P276/P131)."""
    e = entities([qid]).get(qid)
    if not e:
        raise SystemExit(f"{qid}: entity not found on Wikidata")
    coords = claim_values(e, "P625") or qualifier_values(e, "P159", "P625")
    if not coords:
        raise SystemExit(f"{qid} ({label(e)}): no coordinates (P625) on Wikidata")
    c = coords[0]
    out = {"lat": round(c["latitude"], 4), "lon": round(c["longitude"], 4), "_label": label(e)}
    country = claim_values(e, "P17")
    if country:
        raw_country = label(entities([country[0]["id"]])[country[0]["id"]])
        out["country"] = COUNTRY_NAMES.get(raw_country, raw_country)
    # True BFS starting from P159 (headquarters location), P276 (location), and P131 (located in)
    queue = [
        v["id"]
        for prop in ("P159", "P276", "P131")
        for v in claim_values(e, prop)
        if isinstance(v, dict) and "id" in v
    ]
    seen: set[str] = set()
    suburb_city: str | None = None
    steps = 0
    while queue and steps < 24:
        cur = queue.pop(0)
        if cur in seen:
            continue
        seen.add(cur)
        steps += 1
        pe = entities([cur]).get(cur)
        if not pe:
            continue
        if _is_settlement(pe):
            city = _clean_city(label(pe))
            if city:
                out["city"] = city
                break
        if suburb_city is None:
            desc_raw = pe.get("descriptions", {}).get("en", {}).get("value", "")
            m = re.match(r"(?i)^(?:suburb|neighborhood|neighbourhood|district)\s+of\s+([A-Z][^,;(]+)", desc_raw)
            if m:
                suburb_city = m.group(1).strip()
        parents = [v["id"] for v in claim_values(pe, "P131") if isinstance(v, dict) and "id" in v and v["id"] not in seen]
        queue.extend(parents)
    if "city" not in out and suburb_city:
        out["city"] = _clean_city(suburb_city)
    return out


def cmd_find(name: str) -> None:
    d = json.loads(get(WD_API, {"action": "wbsearchentities", "search": name, "language": "en", "format": "json",
                                "type": "item", "limit": 7}))
    ids = [r["id"] for r in d.get("search", [])]
    ents = entities(ids) if ids else {}
    for r in d.get("search", []):
        e = ents.get(r["id"], {})
        c = claim_values(e, "P625")
        where = f"{c[0]['latitude']:.4f}, {c[0]['longitude']:.4f}" if c else "no coordinates"
        print(f"{r['id']:>11}  {r.get('label', '')}  — {r.get('description', '')}  [{where}]")


def cmd_coords() -> None:
    groups = load()
    prefetch_locations([g["wikidata"] for g in groups if _valid_qid(g.get("wikidata")) and not g.get("pin_location")])
    for g in groups:
        if g.get("pin_location"):
            print(f"{g['id']}: pinned -> {g.get('city')}, {g.get('country')} ({g.get('lat')}, {g.get('lon')})")
            continue
        if not _valid_qid(g.get("wikidata")):
            raise SystemExit(f"{g.get('id')}: invalid wikidata QID '{g.get('wikidata')}'")
        loc = location(g["wikidata"])
        print(f"{g['id']}: {loc['_label']} -> {loc.get('city')}, {loc.get('country')} ({loc['lat']}, {loc['lon']})")
        for k in GENERATED:
            if k in loc:
                g[k] = loc[k]
            else:
                g.pop(k, None)
    save(groups)


# ------------------------------------------------------------------ check
def page_text(url: str) -> str:
    raw = get(url, accept="text/html,application/xhtml+xml").decode("utf-8", "replace")
    raw = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", raw)
    return fold(html.unescape(re.sub(r"<[^>]+>", " ", raw)))


def surname(pi: str) -> str:
    parts = pi.strip().split()
    i = len(parts) - 1
    while i > 1:
        prev = parts[i - 1]
        if "." in prev or (len(prev) == 1 and prev.isupper()):
            break
        if prev.lower() in PARTICLES:
            i -= 1
        else:
            break
    return " ".join(parts[i:])


def cmd_check(write: bool) -> int:
    import concurrent.futures

    groups = load()
    prefetch_locations([g["wikidata"] for g in groups if _valid_qid(g.get("wikidata")) and not g.get("pin_location")])
    problems = 0
    ids = set()
    today = dt.date.today().isoformat()

    def _fetch(g: dict) -> tuple[str | None, str | None]:
        url = g.get("website") if isinstance(g.get("website"), str) else ""
        if g.get("manual_check") or not url.startswith("https://"):
            return None, None
        try:
            return page_text(url), None
        except Exception as exc:
            return None, str(exc)

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        fetched = list(pool.map(_fetch, groups))

    for g, (text, err) in zip(groups, fetched):
        msgs = []
        for k in ("id", "name", "pis", "institution", "wikidata", "website"):
            if not g.get(k):
                msgs.append(f"missing {k}")
        if g.get("website") and not (isinstance(g["website"], str) and g["website"].startswith("https://")):
            msgs.append("website must use https://")
        if g.get("id") in ids:
            msgs.append("duplicate id")
        ids.add(g.get("id"))
        coords_ok = False
        if any(g.get(k) is None for k in ("lat", "lon")):
            msgs.append("no coordinates (run: tools/groups.py coords)")
        else:
            lat_raw, lon_raw = g["lat"], g["lon"]
            if isinstance(lat_raw, bool) or isinstance(lon_raw, bool) or not isinstance(lat_raw, (int, float)) or not isinstance(lon_raw, (int, float)):
                msgs.append("non-numeric coordinates")
            else:
                lat_v, lon_v = float(lat_raw), float(lon_raw)
                if not (-90.0 <= lat_v <= 90.0 and -180.0 <= lon_v <= 180.0):
                    msgs.append(f"coordinates out of range ({lat_v}, {lon_v})")
                else:
                    coords_ok = True
        if g.get("wikidata") and not _valid_qid(g["wikidata"]):
            msgs.append(f"invalid wikidata QID '{g['wikidata']}'")
        manual = bool(g.get("manual_check"))
        if manual:
            print(f"  (note: {g.get('id')}: website checked by hand on {g.get('checked', '?')})")
        elif err:
            msgs.append(f"website failed: {err}")
        elif text is not None:
            if isinstance(g.get("pis"), list):
                missing = [p for p in g["pis"] if isinstance(p, str) and not re.search(rf"\b{re.escape(fold(surname(p)))}\b", text)]
                if missing:
                    msgs.append(f"website does not mention {missing}")
            if isinstance(g.get("name"), str) and fold(g["name"]) not in text and not g["name"].endswith(" group"):
                print(f"  (note: {g.get('id')}: the name '{g['name']}' is not on the website)")
        if g.get("pin_location"):
            if not g.get("country"):
                msgs.append("missing country")
            elif g["country"] in COUNTRY_NAMES:
                msgs.append(f"country '{g['country']}' should be '{COUNTRY_NAMES[g['country']]}'")
            if not g.get("city"):
                msgs.append("missing city")
        elif _valid_qid(g.get("wikidata")):
            try:
                loc = location(g["wikidata"])
                if coords_ok and (abs(loc["lat"] - float(g["lat"])) > 1e-3 or abs(loc["lon"] - float(g["lon"])) > 1e-3):
                    msgs.append("coordinates differ from Wikidata (run coords)")
                if loc.get("country") and g.get("country") != loc["country"]:
                    msgs.append(f"country '{g.get('country')}' differs from Wikidata '{loc['country']}' (run coords)")
                if loc.get("city") and g.get("city") != loc["city"]:
                    msgs.append(f"city '{g.get('city')}' differs from Wikidata '{loc['city']}' (run coords)")
            except SystemExit as exc:
                msgs.append(str(exc))
        if msgs:
            problems += 1
            print(f"✗ {g.get('id')}: " + "; ".join(msgs))
        else:
            print(f"✓ {g['id']}")
            if write and not g.get("manual_check"):
                g["checked"] = today
    if write:
        save(groups)
    print(f"{len(groups)} groups, {problems} with problems")
    return 1 if problems else 0


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("find"); f.add_argument("name")
    sub.add_parser("coords")
    c = sub.add_parser("check"); c.add_argument("--write", action="store_true")
    a = ap.parse_args()
    if a.cmd == "find":
        cmd_find(a.name)
    elif a.cmd == "coords":
        cmd_coords()
    else:
        sys.exit(cmd_check(a.write))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
