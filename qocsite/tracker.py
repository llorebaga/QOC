"""Data for the paper tracker pages: classified papers, author identities, per-topic lists, weekly digests."""
from __future__ import annotations

import datetime as dt
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

from qocsite.authors import build_identities, resolve_identity
from qocsite.classify import classify_all

_SUP = str.maketrans("0123456789+-=()in", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁱⁿ")
_SUB = str.maketrans("0123456789+-=()aehklmnopstx", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕₖₗₘₙₒₚₛₜₓ")
_TEX_SYMS = {
    r"\alpha": "α", r"\beta": "β", r"\gamma": "γ", r"\delta": "δ", r"\epsilon": "ε", r"\varepsilon": "ε",
    r"\zeta": "ζ", r"\eta": "η", r"\theta": "θ", r"\kappa": "κ", r"\lambda": "λ", r"\mu": "μ",
    r"\nu": "ν", r"\xi": "ξ", r"\pi": "π", r"\rho": "ρ", r"\sigma": "σ", r"\tau": "τ",
    r"\phi": "φ", r"\varphi": "φ", r"\chi": "χ", r"\psi": "ψ", r"\omega": "ω",
    r"\Gamma": "Γ", r"\Delta": "Δ", r"\Theta": "Θ", r"\Lambda": "Λ", r"\Xi": "Ξ", r"\Pi": "Π",
    r"\Sigma": "Σ", r"\Phi": "Φ", r"\Psi": "Ψ", r"\Omega": "Ω",
    r"\hbar": "ħ", r"\infty": "∞", r"\times": "×", r"\cdot": "·", r"\pm": "±", r"\mp": "∓",
    r"\le": "≤", r"\leq": "≤", r"\ge": "≥", r"\geq": "≥", r"\approx": "≈", r"\sim": "~",
    r"\neq": "≠", r"\to": "→", r"\rightarrow": "→", r"\leftrightarrow": "↔",
    r"\dagger": "†", r"\ell": "ℓ", r"\partial": "∂", r"\nabla": "∇",
}


def _clean_math_expr(m: re.Match) -> str:
    s = m.group(1)
    s = re.sub(r"\\(?:mathrm|text|mathbf|mathcal|mathbb|mathsf|mathit|rm|bf)\{([^{}]+)\}", r"\1", s)
    s = re.sub(r"\\(?:left|right|displaystyle|scriptstyle|quad|qquad|,|;|!)\b", "", s)
    s = s.replace(r"\,", " ").replace(r"\;", " ").replace(r"\!", "")
    for cmd, ch in _TEX_SYMS.items():
        s = re.sub(re.escape(cmd) + r"(?![A-Za-z])", ch, s)
    def _sup(mm: re.Match) -> str:
        inner = mm.group(1)
        return inner.translate(_SUP) if all(c in "0123456789+-=()in" for c in inner) else f"^{inner}"
    def _sub(mm: re.Match) -> str:
        inner = mm.group(1)
        return inner.translate(_SUB) if all(c in "0123456789+-=()aehklmnopstx" for c in inner) else f"_{inner}"
    s = re.sub(r"\^\{([^{}]+)\}", _sup, s)
    s = re.sub(r"_\{([^{}]+)\}", _sub, s)
    s = re.sub(r"\^([0-9in])", lambda mm: mm.group(1).translate(_SUP), s)
    s = re.sub(r"_([0-9aehklmnopstx])", lambda mm: mm.group(1).translate(_SUB), s)
    s = s.replace("{", "").replace("}", "")
    return re.sub(r"\s+", " ", s).strip()


def clean_title(title: str) -> str:
    """Normalize raw arXiv TeX math delimiters, control characters, and double-hyphen dashes for clean HTML display."""
    s = re.sub(r"[\x00-\x1f\x7f]+", "", title)
    if "$" in s:
        s = re.sub(r"\$([^$]+)\$", _clean_math_expr, s)
    s = re.sub(r"(?<!-)---(?!-)", "—", s)
    s = re.sub(r"(?<!-)--(?!-)", "–", s)
    return s


def prepare(papers: list[dict], taxonomy: dict, rules_path: Path, cache_path: Path | None,
            aliases: dict[str, list[str]] | None = None) -> dict:
    topics_of = classify_all(papers, rules_path, cache_path)
    key_of, ids, resolver_ctx = build_identities(papers, aliases=aliases)
    paper_key_of = resolver_ctx.get("paper_key_of") or {}
    order = sorted(papers, key=lambda p: (p["published"], p["id"]), reverse=True)

    records = []
    by_topic: dict[str, list[dict]] = defaultdict(list)
    by_author: dict[str, list[dict]] = defaultdict(list)
    for p in order:
        authors = []
        for a in p["authors"]:
            k = paper_key_of.get((p["id"], a), key_of[a])
            authors.append((ids[k]["name"], ids[k]["slug"], a))
        rec = {
            "id": p["id"], "title": clean_title(p["title"]), "abstract": p["abstract"], "date": p["published"],
            "updated": p.get("updated", p["published"]), "primary": p.get("primary", ""),
            "authors": authors, "topics": [t for t in topics_of[p["id"]] if t in taxonomy["topics"]],
            "doi": p.get("doi"), "journal_ref": p.get("journal_ref"),
        }
        records.append(rec)
        for t in rec["topics"]:
            by_topic[t].append(rec)
        seen_slugs: set[str] = set()
        for _, slug, _ in authors:
            if slug not in seen_slugs:
                seen_slugs.add(slug)
                by_author[slug].append(rec)

    author_list = sorted(ids.values(), key=lambda a: (-a["count"], a["name"]))
    return {
        "papers": records,
        "by_topic": by_topic,
        "by_author": by_author,
        "authors": author_list,
        "identities": ids,
        "resolver_ctx": resolver_ctx,
        "unclassified": sum(1 for r in records if not r["topics"]),
    }


def index_json(data: dict, taxonomy: dict) -> str:
    """Compact index for the client: papers newest first, with author and topic indices (no abstracts)."""
    topic_ids = list(taxonomy["topics"])
    tpos = {t: i for i, t in enumerate(topic_ids)}
    authors: list[list[str]] = []
    apos: dict[str, int] = {}
    rows = []
    for r in data["papers"]:
        ai = []
        for name, slug, _ in r["authors"]:
            if slug not in apos:
                apos[slug] = len(authors)
                authors.append([name, slug])
            ai.append(apos[slug])
        rows.append([r["id"], r["date"], r["title"], ai, [tpos[t] for t in r["topics"]], r["primary"],
                     r["doi"] or "", r["journal_ref"] or ""])
    topics = [[t, taxonomy["topics"][t]["label"], taxonomy["topics"][t]["family"]] for t in topic_ids]
    return json.dumps({"topics": topics, "authors": authors, "papers": rows},
                      ensure_ascii=False, separators=(",", ":"))


def abstracts_json(data: dict) -> dict[int, str]:
    """One JSON file of abstracts per year, loaded by the client only when needed."""
    by_year: dict[int, dict] = defaultdict(dict)
    for r in data["papers"]:
        by_year[int(r["date"][:4])][r["id"]] = r["abstract"]
    return {y: json.dumps(v, ensure_ascii=False, separators=(",", ":")) for y, v in by_year.items()}


def weeks(data: dict, n: int, today: dt.date) -> list[dict]:
    """The last n ISO weeks (Monday-Sunday), newest first, papers grouped by topic family."""
    monday = today - dt.timedelta(days=today.weekday())
    out = []
    for k in range(n):
        start = monday - dt.timedelta(weeks=k)
        end = start + dt.timedelta(days=6)
        items = [r for r in data["papers"] if start.isoformat() <= r["date"] <= end.isoformat()]
        iso = start.isocalendar()
        out.append({"start": start, "end": end, "label": f"{iso[0]}-W{iso[1]:02d}", "papers": items,
                    "current": k == 0, "topics": Counter(t for r in items for t in r["topics"])})
    return out


def group_aliases(groups: list[dict]) -> dict[str, list[str]]:
    """Collect canonical PI -> alternate arXiv spellings across all groups for build_identities()."""
    merged: dict[str, list[str]] = {}
    for g in groups:
        for pi, alts in (g.get("arxiv_names") or {}).items():
            cur = merged.setdefault(pi, [])
            for a in alts:
                if a not in cur:
                    cur.append(a)
    return merged


def prepare_groups(groups: list[dict], data: dict, taxonomy: dict) -> list[dict]:
    """Attach the PIs' author pages, papers and most frequent topics to each research group."""
    ids = data["identities"]
    ctx = data.get("resolver_ctx") or {}
    out = []
    for g in groups:
        pis = []
        papers: dict[str, dict] = {}
        for name in g["pis"]:
            slug, best = None, 0
            for alias in [name] + list(g.get("arxiv_names", {}).get(name, [])):     # every spelling counts
                key = resolve_identity(alias, ctx)
                if key in ids:
                    s = ids[key]["slug"]
                    mine = data["by_author"].get(s, [])
                    for r in mine:
                        papers[r["id"]] = r
                    if len(mine) > best:                 # link the author page with most papers
                        slug, best = s, len(mine)
            pis.append({"name": name, "slug": slug})
        plist = sorted(papers.values(), key=lambda r: (r["date"], r["id"]), reverse=True)
        counts = Counter(t for r in plist for t in r["topics"])
        all_topics = [t for t, n in counts.most_common() if n >= 2]
        if not all_topics:
            all_topics = [t for t, _ in counts.most_common(4)]
        topics = all_topics[:8]
        platforms = [t for t in all_topics if taxonomy["topics"][t]["family"] == "platforms"]
        out.append({**g, "pi_links": pis, "papers": plist, "topic_counts": counts,
                    "topics": topics, "all_topics": all_topics, "platforms": platforms})
    return out
