#!/usr/bin/env python
"""Build the QOC static site into ./_site.

Usage
-----
    python build.py                 # build with the base URL from config.yaml
    python build.py --base QOC      # build for the sub-path /QOC/ (e.g. GitHub Pages)
    python build.py --serve         # build, serve on localhost and rebuild on change

The site is plain HTML/CSS/JS. Content lives in YAML/Markdown files under
data/ and content/, templates under templates/, assets under static/.
"""
from __future__ import annotations

import argparse
import datetime as dt
import functools
import hashlib
import html
import http.server
import subprocess
import sys
import threading
import time
from pathlib import Path

import json
import re

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape
from markupsafe import Markup

from qocsite.content import ContentError, format_reference, render_article
from qocsite import selection
from qocsite.papers import load_papers, yearly_stats
from qocsite import tracker as paper_tracker
from qocsite.classify import load_rules

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "_site"
WATCHED = ["config.yaml", "data", "content", "templates", "static", "qocsite"]


class BuildError(Exception):
    pass


# ------------------------------------------------------------------ loading
def load_yaml(path: Path):
    with path.open(encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def load_taxonomy(path: Path) -> dict:
    """Load and validate the taxonomy; return families with their topics."""
    raw = load_yaml(path)
    families = {f["id"]: {**f, "topics": []} for f in raw["families"]}
    topics: dict[str, dict] = {}
    errors = []

    for t in raw["topics"]:
        tid = t["id"]
        if tid in topics:
            errors.append(f"duplicate topic id '{tid}'")
        if t["family"] not in families:
            errors.append(f"topic '{tid}' has unknown family '{t['family']}'")
        topics[tid] = {**t, "aliases": t.get("aliases", []), "related": t.get("related", [])}

    # Relations are undirected: build symmetric neighbour lists.
    neighbours = {tid: [] for tid in topics}
    edges = set()
    for tid, t in topics.items():
        for rid in t["related"]:
            if rid not in topics:
                errors.append(f"topic '{tid}' relates to unknown topic '{rid}'")
                continue
            if rid == tid:
                errors.append(f"topic '{tid}' relates to itself")
                continue
            edges.add(tuple(sorted((tid, rid))))
    for a, b in sorted(edges):
        neighbours[a].append(b)
        neighbours[b].append(a)

    if errors:
        raise BuildError("taxonomy.yaml:\n  " + "\n  ".join(errors))

    for tid, t in topics.items():
        t["neighbours"] = neighbours[tid]
        t["label"] = t.get("label", t["title"])
        families[t["family"]]["topics"].append(t)

    return {
        "families": list(families.values()),
        "topics": topics,
        "edges": sorted(edges),
    }


def load_articles(taxonomy: dict, references: dict, url) -> dict:
    """Render content/topics/<id>.md for every topic that has one."""
    articles = {}
    for f in sorted((ROOT / "content" / "topics").glob("*.md")):
        tid = f.stem
        if tid not in taxonomy["topics"]:
            raise BuildError(f"content/topics/{f.name}: no topic '{tid}' in taxonomy.yaml")
        try:
            articles[tid] = render_article(tid, f.read_text(encoding="utf-8"), references=references,
                                           topics=taxonomy["topics"], url=url)
        except ContentError as exc:
            raise BuildError(str(exc)) from exc
    return articles


PROBLEM_STATUS = {"open": "Open", "partial": "Partial progress", "solved": "Solved"}
PROBLEM_ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
NAME_PARTICLES = {"da", "das", "de", "del", "della", "di", "dos", "el", "la", "le", "van", "vom", "von"}


def _surname(name: str) -> str:
    """Extract a surname from 'Given [Middle] Family', preserving common nobiliary/compound particles."""
    parts = name.strip().split()
    if len(parts) <= 1:
        return name.strip()
    if len(parts) >= 3 and parts[-2].lower() in NAME_PARTICLES:
        return " ".join(parts[-2:])
    if len(parts) >= 3 and parts[-2] == "Campos" and parts[-1] == "Venuti":
        return "Campos Venuti"
    return parts[-1]


def _short_cite(ref: dict) -> str:
    """Compact citation label like 'Koch et al. (2022)' or 'Lostaglio & Korzekwa (2022)'."""
    authors = ref.get("authors") or []
    year = ref.get("year", "")
    if not authors:
        who = ref.get("title", "")
    elif len(authors) == 1:
        who = _surname(authors[0])
    elif len(authors) == 2:
        who = f"{_surname(authors[0])} & {_surname(authors[1])}"
    else:
        who = f"{_surname(authors[0])} et al."
    return f"{who} ({year})" if year else who


def load_problems(taxonomy: dict, references: dict, url) -> list[dict]:
    """Render content/problems/<id>.md and validate the front matter (see README)."""
    problems, errors = [], []
    fam_by_id = {f["id"]: f["title"] for f in taxonomy["families"]}
    for f in sorted((ROOT / "content" / "problems").glob("*.md")):
        pid = f.stem
        try:
            art = render_article(pid, f.read_text(encoding="utf-8"), references=references,
                                 topics=taxonomy["topics"], url=url)
        except ContentError as exc:
            raise BuildError(str(exc)) from exc
        m = art.meta
        where = f"content/problems/{f.name}"
        if not PROBLEM_ID.match(pid):
            errors.append(f"{where}: bad id (use lowercase words joined by '-')")
        for k in ("title", "question", "status", "topics", "posed_by", "added"):
            if not m.get(k):
                errors.append(f"{where}: missing {k}")
        if m.get("status") not in PROBLEM_STATUS:
            errors.append(f"{where}: status must be one of {', '.join(PROBLEM_STATUS)}")
        if m.get("review", "draft") not in ("draft", "reviewed"):
            errors.append(f"{where}: review must be draft or reviewed")
        for t in m.get("topics") or []:
            if t not in taxonomy["topics"]:
                errors.append(f"{where}: unknown topic '{t}'")
        for p in m.get("posed_by") or []:
            if p.get("key") not in references:
                errors.append(f"{where}: posed_by has unknown key '{p.get('key')}'")
        if errors:
            continue
        # The question and the notes on sources are short Markdown with math, rendered without the outer <p>.
        def inline(text: str) -> Markup:
            out = render_article(pid, text, references=references, topics=taxonomy["topics"], url=url).html
            return Markup(re.sub(r"^<p>(.*)</p>$", r"\1", out.strip(), flags=re.S))

        posed_by = [{"key": p["key"], "where": inline(p.get("where", ""))} for p in m["posed_by"]]
        # Every source that poses the problem is listed with the references, after the cited ones.
        refs = art.citations + [p["key"] for p in posed_by if p["key"] not in art.citations]
        families = list(dict.fromkeys(taxonomy["topics"][t]["family"] for t in m["topics"]))
        posed_summary = [_short_cite(references[p["key"]]) for p in posed_by]
        posed_authors = [a for p in posed_by for a in (references[p["key"]].get("authors") or [])]
        question_html = inline(m["question"])
        search_parts = [
            m["title"],
            _plain(question_html, 1000),
            PROBLEM_STATUS[m["status"]],
            *posed_summary,
            *posed_authors,
            *(taxonomy["topics"][t]["title"] for t in m["topics"]),
            *(taxonomy["topics"][t]["label"] for t in m["topics"]),
            *(fam_by_id[fid] for fid in families),
        ]
        problems.append({"id": pid, "title": m["title"], "question": question_html, "status": m["status"],
                         "status_label": PROBLEM_STATUS[m["status"]], "topics": m["topics"],
                         "families": families, "posed_by": posed_by, "posed_summary": posed_summary,
                         "posed_authors": posed_authors, "search_text": " ".join(search_parts),
                         "added": m["added"], "updated": m.get("updated", m["added"]),
                         "review": m.get("review", "draft"), "article": art, "refs": refs})
    if errors:
        raise BuildError("open problems:\n  " + "\n  ".join(errors))
    order = list(PROBLEM_STATUS)
    return sorted(problems, key=lambda p: (order.index(p["status"]), p["title"].lower()))


def load_resources(path: Path, taxonomy: dict, references: dict, url) -> dict:
    """Load data/resources.yaml: check every reference key and topic id, render the text fields."""
    if not path.exists():
        return {}
    res = load_yaml(path) or {}
    errors = []

    def inline(text: str, where: str) -> Markup:
        try:
            out = render_article(where, text or "", references=references, topics=taxonomy["topics"], url=url).html
        except ContentError as exc:
            errors.append(str(exc))
            return Markup("")
        return Markup(re.sub(r"^<p>(.*)</p>$", r"\1", out.strip(), flags=re.S))

    def check(item: dict, where: str) -> None:
        for t in item.get("topics", []) or []:
            if t not in taxonomy["topics"]:
                errors.append(f"{where}: unknown topic '{t}'")
        for k in ([item["key"]] if "key" in item else []) + (item.get("refs") or []):
            if k not in references:
                errors.append(f"{where}: unknown reference key '{k}'")

    seen_sw: set[str] = set()
    for g in res.get("software", []):
        for s in g["items"]:
            check(s, f"software '{s['name']}'")
            if not str(s.get("url", "")).startswith("https://"):
                errors.append(f"software '{s['name']}': url must be https")
            base_id = "sw-" + re.sub(r"[^a-z0-9]+", "-", s["name"].lower()).strip("-")
            sid = base_id
            n = 2
            while sid in seen_sw:
                sid = f"{base_id}-{n}"
                n += 1
            seen_sw.add(sid)
            s["id"] = sid
            s["what_html"] = inline(s.get("what", ""), "resources")
    for g in res.get("reading", []):
        for r in g["items"]:
            check(r, f"reading '{r.get('key')}'")
            r["note_html"] = inline(r.get("note", ""), "resources")
    for e in res.get("glossary", []):
        check(e, f"glossary '{e['term']}'")
        e["id"] = re.sub(r"[^a-z0-9]+", "-", e["term"].lower()).strip("-")
        e["def_html"] = inline(e["def"], "resources")
    res["glossary"] = sorted(res.get("glossary", []), key=lambda e: e["term"].lower())
    for e in res.get("timeline", []):
        check(e, f"timeline {e['year']}")
        e["text_html"] = inline(e["text"], "resources")
    if errors:
        raise BuildError("resources.yaml:\n  " + "\n  ".join(errors))
    return res


def load_hamiltonians(path: Path, taxonomy: dict, references: dict, url) -> list[dict]:
    """Load and validate data/hamiltonians.yaml (hardware control models & benchmark specs)."""
    if not path.exists():
        return []
    raw = load_yaml(path) or []
    errors, seen = [], set()
    out = []

    def inline(text: str, where: str) -> Markup:
        try:
            rendered = render_article(where, text or "", references=references, topics=taxonomy["topics"], url=url).html
        except ContentError as exc:
            errors.append(str(exc))
            return Markup("")
        return Markup(re.sub(r"^<p>(.*)</p>$", r"\1", rendered.strip(), flags=re.S))

    for h in raw:
        hid = h.get("id", "?")
        where = f"hamiltonian '{hid}'"
        for k in ("id", "title", "architecture", "architecture_label", "regimes", "dim", "summary", "equation", "topics", "refs"):
            if not h.get(k):
                errors.append(f"{where}: missing {k}")
        if hid in seen:
            errors.append(f"duplicate hamiltonian id '{hid}'")
        seen.add(hid)
        for t in h.get("topics") or []:
            if t not in taxonomy["topics"]:
                errors.append(f"{where}: unknown topic '{t}'")
        for k in h.get("refs") or []:
            if k not in references:
                errors.append(f"{where}: unknown reference key '{k}'")
        if errors:
            continue
        tasks = []
        for tk in h.get("tasks") or []:
            tasks.append({
                "name": tk["name"],
                "target": tk.get("target", ""),
                "baseline": tk.get("baseline", ""),
                "target_html": inline(tk.get("target", ""), where),
                "baseline_html": inline(tk.get("baseline", ""), where),
            })
        out.append({
            **h,
            "dissipation_html": inline(h.get("dissipation", ""), where) if h.get("dissipation") else Markup(""),
            "controls_html": inline(h.get("controls", ""), where) if h.get("controls") else Markup(""),
            "tasks": tasks,
        })
    if errors:
        raise BuildError("hamiltonians.yaml:\n  " + "\n  ".join(errors))
    return out


def hamiltonians_export_json(hamiltonians: list[dict], references: dict) -> str:
    """Clean machine-readable JSON export of the hardware Hamiltonian library."""
    rows = []
    for h in hamiltonians:
        rows.append({
            "id": h["id"],
            "title": h["title"],
            "architecture": h["architecture"],
            "architecture_label": h["architecture_label"],
            "regimes": h["regimes"],
            "dim": h["dim"],
            "summary": h["summary"],
            "equation_latex": h["equation"],
            "dissipation": h.get("dissipation", ""),
            "controls": h.get("controls", ""),
            "params": h.get("params", []),
            "tasks": [{"name": tk["name"], "target": tk["target"], "baseline": tk["baseline"]} for tk in h["tasks"]],
            "python_code": h.get("python_code", "").strip(),
            "julia_code": h.get("julia_code", "").strip(),
            "topics": h["topics"],
            "references": [{
                "key": k,
                "title": references[k].get("title", ""),
                "authors": references[k].get("authors", []),
                "year": references[k].get("year"),
                "doi": references[k].get("doi", ""),
                "arxiv": references[k].get("arxiv", ""),
            } for k in h["refs"]],
        })
    return json.dumps(rows, ensure_ascii=False, indent=2)


def load_groups(path: Path, taxonomy: dict) -> list[dict]:
    """Load and validate data/groups.yaml (maintained with tools/groups.py)."""
    if not path.exists():
        return []
    groups = load_yaml(path) or []
    errors, seen = [], set()
    for g in groups:
        gid = g.get("id", "?")
        for k in ("id", "name", "pis", "institution", "wikidata", "website", "country", "lat", "lon"):
            if g.get(k) in (None, "", []):
                errors.append(f"group '{gid}': missing {k}")
        if gid in seen:
            errors.append(f"duplicate group id '{gid}'")
        seen.add(gid)
    if errors:
        raise BuildError("groups.yaml (see tools/groups.py):\n  " + "\n  ".join(errors))
    return groups


def groups_data(groups: list[dict], taxonomy: dict, url) -> list[dict]:
    """Compact group records for the map script."""
    return [{"id": g["id"], "name": g["name"], "pis": g["pis"], "institution": g["institution"],
             "place": ", ".join(x for x in (g.get("city"), g["country"]) if x), "lat": g["lat"], "lon": g["lon"],
             "topics": g["topics"], "platforms": g["platforms"],
             "url": url(f"groups/{g['id']}/"),
             "labels": [taxonomy["topics"][t]["label"] for t in g["topics"][:4]]} for g in groups]


def map_data(taxonomy: dict, articles: dict, url) -> dict:
    """Graph data for the interactive field map."""
    return {
        "families": [{"id": f["id"], "title": f["title"]} for f in taxonomy["families"]],
        "nodes": [{"id": t["id"], "label": t["label"], "title": t["title"], "family": t["family"],
                   "short": t["short"], "url": url(f"topics/{t['id']}/"), "article": t["id"] in articles,
                   "aliases": t["aliases"], "degree": len(t["neighbours"])}
                  for t in taxonomy["topics"].values()],
        "links": [{"source": a, "target": b} for a, b in taxonomy["edges"]],
    }


def _plain(text: str, limit: int = 180) -> str:
    """Strip HTML tags and math delimiters for compact search snippets."""
    s = html.unescape(re.sub(r"<[^>]+>", " ", str(text or "")))
    s = re.sub(r"\\\(|\\\)|\$\$", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return (s[: limit - 1].rstrip() + "…") if len(s) > limit else s


def related_problems_for(pr: dict, problems: list[dict], limit: int = 6) -> tuple[list[dict], bool]:
    """Return up to `limit` other problems, prioritizing shared topics; flag indicates whether any share a topic."""
    mine = set(pr["topics"])
    order = list(PROBLEM_STATUS)
    others = [o for o in problems if o["id"] != pr["id"]]
    scored = sorted(
        others,
        key=lambda o: (-len(mine & set(o["topics"])), order.index(o["status"]), o["title"].lower()),
    )
    has_shared = bool(scored and (mine & set(scored[0]["topics"])))
    return scored[:limit], has_shared


def search_index_data(taxonomy: dict, problems: list[dict], groups: list[dict],
                      hamiltonians: list[dict], resources: dict, references: dict, url,
                      leaderboard: dict | None = None) -> list[dict]:
    """Compact site-wide search index covering topics, open problems, Hamiltonians, leaderboard, groups and resources."""
    items: list[dict] = []
    fam_by_id = {f["id"]: f["title"] for f in taxonomy["families"]}
    tlabel = lambda tid: taxonomy["topics"][tid]["label"]

    for t in taxonomy["topics"].values():
        items.append({
            "k": "topic",
            "t": t["title"],
            "s": t["short"],
            "m": " ".join([fam_by_id[t["family"]], t["label"], *t["aliases"]]),
            "u": url(f"topics/{t['id']}/"),
        })
    for pr in problems:
        items.append({
            "k": "problem",
            "t": pr["title"],
            "s": f"{pr['status_label']} · {_plain(pr['question'], 150)}",
            "m": " ".join([pr["status_label"], *pr["posed_summary"], *pr["posed_authors"],
                           *(fam_by_id[fid] for fid in pr["families"]), *(tlabel(t) for t in pr["topics"])]),
            "u": url(f"open-problems/{pr['id']}/"),
        })
    for h in hamiltonians:
        items.append({
            "k": "hamiltonian",
            "t": h["title"],
            "s": f"{h['architecture_label']} ({h['dim']}) · {h['summary']}",
            "m": " ".join([h["architecture_label"], *h["regimes"], *(tlabel(t) for t in h["topics"])]),
            "u": url(f"hamiltonians/{h['id']}/"),
        })
    if leaderboard:
        items.append({
            "k": "leaderboard",
            "t": "QOC Leaderboard (QOCBench)",
            "s": "Equal-budget rankings across nominal, robust, colored-noise, closed-loop, minimal-time DNPO and Lindblad tracks.",
            "m": "qocbench benchmark ranking method finder dnpo certificate speed limit",
            "u": url("leaderboard/"),
        })
        track_entries = [
            ("nominal", "Nominal class rankings", "12 fixed-horizon verified tasks, 30–3000 PE, Dolan–Moré profile"),
            ("robust", "Robust & colored noise rankings", "Static held-out ensemble, 1/f^alpha / OU colored noise, out-of-box sensitivity"),
            ("closed-loop", "Closed-loop calibration rankings", "Finite-shot noisy oracle, mismatch sensitivity sweep, SPSA, CMA-ES, dCRAB"),
            ("mintime", "Minimal time & DNPO certificates", "Exact speed-limit lower bounds T_cert and finite-horizon reachability envelopes"),
            ("open-system", "Open-system Lindblad rankings", "Closed-system GRAPE vs. Lindblad-adjoint GRAPE across 9 dissipative tasks"),
        ]
        for tid, title, sub in track_entries:
            items.append({
                "k": "leaderboard",
                "t": title,
                "s": sub,
                "m": f"qocbench leaderboard track {tid}",
                "u": url(f"leaderboard/?track={tid}"),
            })
        for sk, sm in leaderboard.get("solvers", {}).items():
            if sm.get("track") == "closed_loop":
                st_track = "closed-loop"
            elif sk == "grape-open":
                st_track = "open-system"
            elif sk.endswith("-robust") or sk == "grape-ff":
                st_track = "robust"
            else:
                st_track = "nominal"
            items.append({
                "k": "leaderboard",
                "t": f"{sm['label']} (benchmark)",
                "s": f"{sm['family']} · {sm['short']}",
                "m": f"solver algorithm qocbench {sk} {sm.get('topic', '')}",
                "u": url(f"leaderboard/?track={st_track}&solver={sk}"),
            })
        for tk, tm in leaderboard.get("tasks", {}).items():
            items.append({
                "k": "leaderboard",
                "t": f"{tm['label']} — benchmark",
                "s": f"{tm['architecture_label']} · {tm['gate']} · {tm['note'][:120]}",
                "m": f"qocbench task {tk} {tm['architecture']} {tm['gate']} {tm['objective_label']}",
                "u": url(f"leaderboard/?task={tk}"),
            })
    for g in sorted(groups, key=lambda x: x["name"].lower()):
        place = ", ".join(x for x in (g.get("city"), g["country"]) if x)
        items.append({
            "k": "group",
            "t": g["name"],
            "s": f"{', '.join(g['pis'])} · {g['institution']}, {place}",
            "m": " ".join(tlabel(t) for t in g["topics"]),
            "u": url(f"groups/{g['id']}/"),
        })
    for e in resources.get("glossary", []):
        items.append({
            "k": "glossary",
            "t": e["term"],
            "s": _plain(e["def_html"], 160),
            "m": " ".join(tlabel(t) for t in (e.get("topics") or [])),
            "u": url(f"resources/#g-{e['id']}"),
        })
    for grp in resources.get("software", []):
        for s in grp["items"]:
            items.append({
                "k": "software",
                "t": s["name"],
                "s": f"{s['lang']} · {_plain(s['what_html'], 140)}",
                "m": " ".join([grp["group"], *(tlabel(t) for t in (s.get("topics") or []))]),
                "u": url(f"resources/#{s['id']}"),
            })
    for grp in resources.get("reading", []):
        for r in grp["items"]:
            ref = references[r["key"]]
            authors = ", ".join(ref.get("authors", [])[:3])
            year = ref.get("year", "")
            note = _plain(r.get("note_html", ""), 120)
            items.append({
                "k": "reading",
                "t": ref.get("title", ""),
                "s": f"{authors} ({year})" + (f" · {note}" if note else ""),
                "m": " ".join([grp["group"], *ref.get("authors", []), *(tlabel(t) for t in (r.get("topics") or []))]),
                "u": url("resources/#reading"),
            })
    return items


def _fmt_lb_val(val: float) -> str:
    if val == 0:
        return "0"
    av = abs(val)
    if 1e-2 <= av < 100:
        return f"{val:.3g}"
    return f"{val:.2e}".replace("e-0", "e-").replace("e+0", "e+")


def load_leaderboard(path: Path) -> dict | None:
    """Load the exported QOCBench leaderboard dataset if present."""
    if not path.exists():
        return None
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("schema") != "qocbench.website_leaderboard.v1":
        raise BuildError(f"unexpected leaderboard schema in {path}: {data.get('schema')!r}")
    return data


def hamiltonian_benchmarks_map(lb: dict | None, taxonomy: dict) -> dict[str, list[dict]]:
    """Build per-Hamiltonian winning benchmark rows for /hamiltonians/<id>/ detail pages."""
    if not lb:
        return {}
    solvers = lb.get("solvers", {})
    tasks = lb.get("tasks", {})
    valid_topics = set(taxonomy["topics"])
    out: dict[str, list[dict]] = {}

    def _winner(score_map: dict, exclude: set[str] = frozenset()) -> tuple[str, float] | None:
        cands = [
            (sk, float(st["median"]))
            for sk, st in score_map.items()
            if sk not in exclude and isinstance(st, dict) and st.get("median") is not None
        ]
        return min(cands, key=lambda x: (x[1], x[0])) if cands else None

    def _add(tk: str, track: str, track_id: str, winner: tuple[str, float] | None, metric: str, cert_fmt: str = "") -> None:
        if not winner or tk not in tasks:
            return
        sk, val = winner
        tm = tasks[tk]
        sm = solvers.get(sk, {})
        topic = sm.get("topic", "")
        out.setdefault(tm["problem_id"], []).append({
            "track": track,
            "track_id": track_id,
            "task_id": tk,
            "task_label": tm["label"],
            "winner_label": sm.get("label", sk),
            "winner_topic": topic if topic in valid_topics else "",
            "score_fmt": _fmt_lb_val(val),
            "metric": metric,
            "cert_fmt": cert_fmt,
        })

    nom_3000 = lb.get("nominal", {}).get("3000", {})
    for tk in lb.get("suites", {}).get("nominal", []):
        _add(tk, "Nominal", "nominal", _winner(nom_3000.get(tk, {})), "verified 1−F (3000 PE)")
    for tk in lb.get("suites", {}).get("robust", []):
        _add(tk, "Robust", "robust", _winner(lb.get("robust_static", {}).get(tk, {}), {"grape-ff-unreg"}), "sealed 1−F (3000 PE)")
    for tk in lb.get("suites", {}).get("colored", []):
        _add(tk, "Colored", "robust", _winner(lb.get("robust_colored", {}).get(tk, {})), "1/f & OU 1−F (3000 PE)")
    for tk in lb.get("suites", {}).get("closed_loop", []):
        _add(tk, "Closed-loop", "closed-loop", _winner(lb.get("closed_loop", {}).get(tk, {})), "true 1−F (400×2000 shots)")
    certs = lb.get("certificates", {}).get("mintime", {})
    for tk in lb.get("suites", {}).get("mintime", []):
        mt = lb.get("mintime", {}).get(tk, {})
        c = certs.get(tk)
        cf = f"T* ≥ {_fmt_lb_val(c['t_cert'])}" if c else ""
        _add(tk, "Min-time", "mintime", _winner(mt.get("solvers", {})), "T* (ε = 10⁻⁴)", cert_fmt=cf)
    for tk in lb.get("suites", {}).get("open_system", []):
        _add(tk, "Open-system", "open-system", _winner(lb.get("open_system", {}).get(tk, {})), "Lindblad 1−F (3000 PE)")
    return out


def trends_data(tracked: dict, taxonomy: dict, stats: dict, url) -> dict:
    """Annual paper counts per topic for the interactive /papers/trends/ page."""
    first_year = stats["first_year"]
    last_year = max((int(p["date"][:4]) for p in tracked["papers"]), default=dt.date.today().year)
    years = list(range(first_year, last_year + 1))
    yidx = {y: i for i, y in enumerate(years)}
    totals = [0] * len(years)
    by_topic_counts: dict[str, list[int]] = {tid: [0] * len(years) for tid in taxonomy["topics"]}
    for p in tracked["papers"]:
        yi = yidx.get(int(p["date"][:4]))
        if yi is None:
            continue
        totals[yi] += 1
        for tid in p["topics"]:
            by_topic_counts[tid][yi] += 1

    # Compare the last 5 complete years with the 5 years before them
    complete_end = len(years) - 1  # exclude partial last_year
    rec_slice = slice(max(0, complete_end - 5), complete_end)
    prev_slice = slice(max(0, complete_end - 10), max(0, complete_end - 5))
    recent_label = f"{years[rec_slice.start]}–{years[rec_slice.stop - 1]}" if complete_end > 0 else str(last_year)

    fam_by_id = {f["id"]: f["title"] for f in taxonomy["families"]}
    topics = []
    for tid, t in taxonomy["topics"].items():
        c = by_topic_counts[tid]
        recent = sum(c[rec_slice])
        prev = sum(c[prev_slice])
        growth = (recent - prev) / prev if prev >= 5 else None
        topics.append({
            "id": tid,
            "label": t["label"],
            "title": t["title"],
            "family": t["family"],
            "family_title": fam_by_id[t["family"]],
            "counts": c,
            "total": sum(c),
            "recent": recent,
            "growth": round(growth, 3) if growth is not None else None,
            "url": url(f"topics/{tid}/"),
            "papers_url": url(f"papers/?topic={tid}"),
        })
    return {
        "years": years,
        "partial_year": last_year,
        "recent_label": recent_label,
        "totals": totals,
        "topics": topics,
    }


# ------------------------------------------------------------------ building
def make_env(base: str, config: dict, taxonomy: dict) -> Environment:
    env = Environment(
        loader=FileSystemLoader(ROOT / "templates"),
        autoescape=select_autoescape(["html", "xml"]),
        trim_blocks=True,
        lstrip_blocks=True,
        undefined=StrictUndefined,
    )
    base = "/" + base.strip("/") + "/" if base.strip("/") else "/"

    def url(path: str = "") -> str:
        """Absolute URL for a site path, respecting the base URL."""
        return base + path.lstrip("/")

    @functools.lru_cache(maxsize=None)
    def asset(path: str) -> str:
        """URL of a static asset with a content hash for cache busting."""
        file = ROOT / "static" / path
        if not file.exists():
            raise BuildError(f"missing static asset: static/{path}")
        digest = hashlib.sha1(file.read_bytes()).hexdigest()[:8]
        return url(f"static/{path}?v={digest}")

    sections = {s["id"]: s for s in config["sections"]}
    env.globals.update(
        site=config["site"],
        nav=config["nav"],
        sections=config["sections"],
        section_by_id=sections,
        taxonomy=taxonomy,
        url=url,
        asset=asset,
        build_date=dt.date.today(),
        build_year=dt.date.today().year,
    )
    return env


WRITTEN: set[Path] = set()      # files produced by the current build


def write(target: Path, data: bytes) -> None:
    """Write only if changed, and remember the file (stale files are removed after the build)."""
    WRITTEN.add(target)
    if target.exists() and target.read_bytes() == data:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


PAGES: list[str] = []           # site paths of the HTML pages of the current build (for the sitemap)


def render(env: Environment, template: str, out_path: str, **ctx) -> None:
    if out_path.endswith(".html"):
        ctx.setdefault("page_path", out_path.removesuffix("index.html"))
        if ctx.get("page_id") != "404":
            PAGES.append(ctx["page_path"])
    write(OUT / out_path, env.get_template(template).render(**ctx).encode("utf-8"))


def write_sitemap(env: Environment) -> None:
    root = env.globals["site"]["url"].rstrip("/")
    locs = [f"  <url><loc>{root}{env.globals['url'](p)}</loc></url>" for p in sorted(PAGES)]
    lines = ['<?xml version="1.0" encoding="utf-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', *locs, "</urlset>", ""]
    write(OUT / "sitemap.xml", "\n".join(lines).encode("utf-8"))


def copy_static() -> None:
    for src in (ROOT / "static").rglob("*"):
        rel = src.relative_to(ROOT / "static")
        if src.is_file() and not any(p.startswith(("_", ".")) for p in rel.parts):
            write(OUT / "static" / rel, src.read_bytes())


def remove_stale() -> None:
    for f in sorted(OUT.rglob("*"), reverse=True):
        if f.is_file() and f not in WRITTEN:
            f.unlink()
        elif f.is_dir() and not any(f.iterdir()):
            f.rmdir()


def build(base: str | None = None, quiet: bool = False) -> None:
    t0 = time.perf_counter()
    config = load_yaml(ROOT / "config.yaml")
    taxonomy = load_taxonomy(ROOT / "data" / "taxonomy.yaml")
    references = load_yaml(ROOT / "data" / "references.yaml") or {}
    env = make_env(base if base is not None else config["site"]["base_url"], config, taxonomy)
    url = env.globals["url"]
    articles = load_articles(taxonomy, references, url)
    problems = load_problems(taxonomy, references, url)
    problems_by_topic: dict[str, list[dict]] = {}
    fam_problem_counts: dict[str, int] = {}
    for pr in problems:
        for t in pr["topics"]:
            problems_by_topic.setdefault(t, []).append(pr)
        for fid in pr["families"]:
            fam_problem_counts[fid] = fam_problem_counts.get(fid, 0) + 1
    problem_families = [
        {"id": f["id"], "title": f["title"], "count": fam_problem_counts[f["id"]]}
        for f in taxonomy["families"] if f["id"] in fam_problem_counts
    ]
    papers = load_papers(ROOT / "data" / "papers")
    totals_file = ROOT / "data" / "quality" / "quantph-totals.json"
    totals = json.loads(totals_file.read_text(encoding="utf-8")) if totals_file.exists() else None
    stats = yearly_stats(papers, quantph_totals=totals)
    rules_file = ROOT / "data" / "classifier.yaml"
    try:
        load_rules(rules_file, set(taxonomy["topics"]))          # validates topic ids
    except ValueError as exc:
        raise BuildError(str(exc)) from exc
    tracked = paper_tracker.prepare(papers, taxonomy, rules_file, ROOT / ".cache" / "topics.json")
    groups = paper_tracker.prepare_groups(load_groups(ROOT / "data" / "groups.yaml", taxonomy), tracked, taxonomy)
    groups_by_topic: dict[str, list[dict]] = {}
    for g in groups:
        for t in g["topics"]:
            groups_by_topic.setdefault(t, []).append(g)
    for t, glist in groups_by_topic.items():
        glist.sort(key=lambda g: (-g["topic_counts"].get(t, 0), g["name"].lower()))
    resources = load_resources(ROOT / "data" / "resources.yaml", taxonomy, references, url)
    hamiltonians = load_hamiltonians(ROOT / "data" / "hamiltonians.yaml", taxonomy, references, url)
    hamiltonians_by_topic: dict[str, list[dict]] = {}
    arch_map: dict[str, dict] = {}
    for h in hamiltonians:
        for t in h["topics"]:
            hamiltonians_by_topic.setdefault(t, []).append(h)
        entry = arch_map.setdefault(h["architecture"], {"id": h["architecture"], "label": h["architecture_label"], "count": 0})
        entry["count"] += 1
    architectures = list(arch_map.values())
    quality_file = ROOT / "data" / "quality" / "summary.yaml"
    quality = load_yaml(quality_file) if quality_file.exists() else None
    leaderboard = load_leaderboard(ROOT / "data" / "leaderboard.json")
    ham_bench_by_id = hamiltonian_benchmarks_map(leaderboard, taxonomy)
    env.globals.update(articles=articles, problems=problems, problems_by_topic=problems_by_topic,
                       problem_families=problem_families, groups_by_topic=groups_by_topic,
                       hamiltonians=hamiltonians, hamiltonians_by_topic=hamiltonians_by_topic,
                       leaderboard=leaderboard, paper_stats=stats, selection=selection,
                       quality=quality, tracked=tracked,
                       fmt_ref=lambda key: Markup(format_reference(references[key])),
                       references=references)

    # Files are written in place (unchanged files are left alone) and stale ones are
    # removed at the end, so a running dev server never serves a half-empty folder.
    WRITTEN.clear()
    PAGES.clear()
    OUT.mkdir(exist_ok=True)
    copy_static()
    write(OUT / ".nojekyll", b"")

    # Pages
    render(env, "pages/home.html", "index.html", page_id="home")
    render(env, "pages/about.html", "about/index.html", page_id="about")
    render(env, "pages/404.html", "404.html", page_id="404")
    for section in config["sections"]:
        template = "pages/section.html" if section["page"] == "placeholder" else f"pages/{section['page']}.html"
        extra = {"graph_json": Markup(json.dumps(map_data(taxonomy, articles, url), ensure_ascii=False)
                                      .replace("</", "<\\/"))} if section["id"] == "map" else {}
        if section["id"] == "resources":
            extra = {"res": resources}
        if section["id"] == "hamiltonians":
            extra = {"architectures": architectures}
        if section["id"] == "leaderboard":
            extra = {"leaderboard_json": Markup(json.dumps(leaderboard or {}, ensure_ascii=False, separators=(",", ":"))
                                                .replace("</", "<\\/"))}
        if section["id"] == "groups":
            extra = {"groups": groups,
                     "groups_json": Markup(json.dumps(groups_data(groups, taxonomy, url), ensure_ascii=False)
                                           .replace("</", "<\\/")),
                     "topic_options": sorted({t for g in groups for t in g["topics"]}),
                     "platform_options": sorted({t for g in groups for t in g["platforms"]})}
        render(env, template, f"{section['id']}/index.html", page_id=section["id"], section=section, **extra)

    if leaderboard is not None:
        write(OUT / "leaderboard" / "data.json", json.dumps(leaderboard, ensure_ascii=False, indent=2).encode("utf-8"))

    # One page per topic (with or without an article yet), with its recent papers and a feed
    for family in taxonomy["families"]:
        siblings = family["topics"]
        for i, topic in enumerate(siblings):
            topic_papers = tracked["by_topic"].get(topic["id"], [])
            render(env, "pages/topic.html", f"topics/{topic['id']}/index.html", page_id="map",
                   topic=topic, family=family, article=articles.get(topic["id"]),
                   topic_papers=topic_papers,
                   prev_topic=siblings[i - 1] if i > 0 else None,
                   next_topic=siblings[i + 1] if i + 1 < len(siblings) else None)
            render(env, "feeds/atom.xml", f"topics/{topic['id']}/feed.xml", feed_title=f"QOC — {topic['title']}",
                   feed_id=f"topics/{topic['id']}/", feed_page=f"topics/{topic['id']}/", entries=topic_papers[:30])

    # Open problems: one page each + Atom feed (the list is on the section page)
    for pr in problems:
        related_problems, has_shared_problems = related_problems_for(pr, problems)
        render(env, "pages/problem.html", f"open-problems/{pr['id']}/index.html", page_id="open-problems", pr=pr,
               related_problems=related_problems, has_shared_problems=has_shared_problems)
    problem_feed_entries = sorted(problems, key=lambda p: (str(p["updated"]), str(p["added"]), p["id"]), reverse=True)
    render(env, "feeds/problems.xml", "open-problems/feed.xml", entries=problem_feed_entries)

    # Hardware Hamiltonians: one page each + downloadable JSON catalog
    for h in hamiltonians:
        mine = set(h["topics"])
        related_hams = sorted(
            [o for o in hamiltonians if o["id"] != h["id"]],
            key=lambda o: (o["architecture"] != h["architecture"], -len(mine & set(o["topics"])), o["title"].lower()),
        )[:6]
        render(env, "pages/hamiltonian.html", f"hamiltonians/{h['id']}/index.html", page_id="hamiltonians",
               h=h, related_hams=related_hams, ham_benchmarks=ham_bench_by_id.get(h["id"], []))
    write(OUT / "hamiltonians" / "data.json", hamiltonians_export_json(hamiltonians, references).encode("utf-8"))

    # Research groups: one page each (the map and the list are on the section page)
    for g in groups:
        render(env, "pages/group.html", f"groups/{g['id']}/index.html", page_id="groups", g=g)

    # Site-wide search index (loaded on demand when opening search)
    write(OUT / "search-index.json",
          json.dumps(search_index_data(taxonomy, problems, groups, hamiltonians, resources, references, url, leaderboard),
                     ensure_ascii=False, separators=(",", ":")).encode("utf-8"))

    # Paper tracker: data for the client, author pages, weekly digest, feed
    write(OUT / "papers" / "data" / "index.json", paper_tracker.index_json(tracked, taxonomy).encode("utf-8"))
    for year, blob in paper_tracker.abstracts_json(tracked).items():
        write(OUT / "papers" / "data" / f"abstracts-{year}.json", blob.encode("utf-8"))
    render(env, "pages/authors.html", "papers/authors/index.html", page_id="papers",
           top_authors=[a for a in tracked["authors"] if a["count"] >= 8])
    render(env, "pages/weekly.html", "papers/weekly/index.html", page_id="papers",
           weeks=paper_tracker.weeks(tracked, 4, dt.date.today()))
    trends = trends_data(tracked, taxonomy, stats, url)
    render(env, "pages/trends.html", "papers/trends/index.html", page_id="papers",
           trends_partial_year=trends["partial_year"], trends_recent_label=trends["recent_label"],
           trends_json=Markup(json.dumps(trends, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")))
    render(env, "feeds/atom.xml", "papers/feed.xml", feed_title="QOC — new quantum control papers",
           feed_id="papers/", feed_page="papers/", entries=tracked["papers"][:50])

    write_sitemap(env)
    remove_stale()
    n = sum(1 for _ in OUT.rglob("*.html"))
    if not quiet:
        print(f"built {n} pages ({len(articles)} articles, {len(problems)} problems, {len(references)} references, "
              f"{stats['total']} papers) into {OUT.relative_to(ROOT)}/ in {time.perf_counter() - t0:.2f}s")


# ------------------------------------------------------------------ serving
def snapshot() -> dict[Path, float]:
    files = {}
    for name in WATCHED:
        p = ROOT / name
        if p.is_file():
            files[p] = p.stat().st_mtime
        elif p.is_dir():
            for f in p.rglob("*"):
                if f.is_file():
                    files[f] = f.stat().st_mtime
    return files


def watch(base: str) -> None:
    last = snapshot()
    while True:
        time.sleep(0.8)
        now = snapshot()
        if now != last:
            last = now
            # A fresh process, so edits to build.py / qocsite/ take effect without a restart.
            subprocess.run([sys.executable, str(ROOT / "build.py"), "--base", base or "/"], cwd=ROOT)


def serve(port: int) -> None:
    base = "/"
    build(base)
    threading.Thread(target=watch, args=(base,), daemon=True).start()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"serving on http://localhost:{port}/  (rebuilds on change, Ctrl+C to stop)")
        httpd.serve_forever()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", help="base URL path, e.g. QOC for /QOC/ (default: from config.yaml)")
    ap.add_argument("--serve", action="store_true", help="serve locally and rebuild on changes")
    ap.add_argument("--port", type=int, default=8000)
    args = ap.parse_args()
    try:
        if args.serve:
            serve(args.port)
        else:
            build(args.base)
    except BuildError as exc:
        sys.exit(f"build error: {exc}")


if __name__ == "__main__":
    main()
