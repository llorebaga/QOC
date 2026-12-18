"""Author identities for the paper tracker: group the spellings of a name that belong to the same person.

arXiv lists authors as free text ("M. H. Goerz", "Michael Goerz", "Michael H. Goerz"). The rule:

* names are compared without diacritics, case and dots; umlaut transliterations ("Mueller" = "Muller") are
  merged only when a real diacritic variant ("ü"/"ö"/"ä"/"ø") exists in the corpus for that token (preserving
  German/Nordic merges while avoiding East Asian and non-German collisions such as Xu/Xue, Yu/Yue, Michal/Michael);
* hyphenated given names stay one token ("Zhao-Ming" and "Zhao-Wei" stay distinct), except for explicit
  homonym splits configured in SPLIT_SPELLINGS;
* the surname is the last non-initial word together with particles before it ("van Frank", "vom Ende", "de Fouquières");
  trailing single-letter patronymic/second-surname initials ("A. A. Diaz V.", "Revathy B. S.") are not treated as surnames;
* two spellings are the same person if surname and first given name agree;
* an initial-only spelling ("M. M. Müller", "M. Goerz") is resolved per paper and attached to a full-name
  identity with that initial and surname only when that specific paper shares unambiguous coauthor support
  with the candidate (at least one unambiguous shared coauthor — where unambiguous means at most one full-name
  identity in the corpus has that coauthor's initial and surname — or at least two unambiguous shared coauthors
  for bare initials on competing surnames, with a >= 95% corpus-count tie-breaker if multiple candidates match);
  a first initial plus a full middle name ("A. Pedro Aguiar") matches a unique full-name candidate sharing both;
  unresolved initial-only buckets keep their middle initial ("li|j|s" vs "li|j|c");
* curated PI aliases (from groups.yaml `arxiv_names`) unify all spellings into a single canonical author identity
  globally across group pages and the author index.

Different people who share a full first name and surname are not distinguished unless explicitly split; this is
stated on the author page.
"""
from __future__ import annotations

import re
import unicodedata
from collections import Counter, defaultdict

PARTICLES = {
    "van", "von", "vom", "de", "der", "den", "del", "della", "dalla", "dal", "degli",
    "des", "di", "da", "du", "dos", "das", "le", "la", "las", "ten", "ter", "te",
    "zu", "af", "al", "el", "y", "e", "bin", "ben",
}
SUFFIXES = {"jr", "sr", "ii", "iii", "iv"}
EXTRA = str.maketrans({
    "ø": "o", "Ø": "O", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "ß": "ss",
    "æ": "ae", "Æ": "AE", "œ": "oe", "Œ": "OE", "ı": "i",
    "`": "'", "’": "'", "‘": "'",
})

# Explicit homonym splits where hyphenation distinguishes two distinct researchers in the corpus.
SPLIT_SPELLINGS: dict[str, str] = {
    "Guo-Feng Zhang": "zhang|guo-feng",
}


def fold(s: str) -> str:
    s = re.sub(r"[\x00-\x1f\x7f]+", "", s)
    s = unicodedata.normalize("NFKD", s.translate(EXTRA))
    return "".join(c for c in s if not unicodedata.combining(c))


def umlauts(s: str, targets: set[str] | None = None) -> str:
    """Fold German/Nordic ue/oe/ae transliterations. When `targets` is given, fold only when the target exists."""
    folded = s.replace("ue", "u").replace("oe", "o").replace("ae", "a")
    if targets is None:
        return folded
    return folded if folded in targets else s


def _clean_display_name(name: str) -> str:
    """Clean display anomalies (control chars, affiliation digits, footnote markers, TeX quotes) while preserving diacritics."""
    s = re.sub(r"[\x00-\x1f\x7f]+", "", name).strip()
    s = s.replace("``", '"').replace("''", '"').replace("`", "'")
    s = re.sub(r"^\d+\s+", "", s)
    s = re.sub(r"[*†‡]+$", "", s).strip()
    s = re.sub(r"(?<=[A-Za-zÀ-ÖØ-öø-ÿ])\d+\b", "", s)
    return re.sub(r"\s+", " ", s).strip()


def _clean_raw_name(name: str) -> str:
    """Strip control chars, affiliation digits, footnote markers, and expand 'K-A.' hyphenated initials."""
    s = fold(_clean_display_name(name)).strip()
    s = re.sub(r"\b([A-Za-z])-([A-Za-z]\.)", r"\1. -\2", s)
    return s


def _is_hyphen_mid_initial(name: str) -> bool:
    """Return True for hyphenated East Asian / compound initials like 'D. -S. Wang', 'J.-L. Zhang', 'K-A. Brickman'."""
    s = _clean_raw_name(name)
    return bool(re.match(r"^[A-Za-z]\.?\s*-\s*[A-Za-z]\.?(?:\s|$)", s))


def split_name(name: str) -> tuple[list[str], str] | None:
    """(given-name tokens, surname) in folded lowercase; None if the name cannot be parsed."""
    cleaned = _clean_raw_name(name)
    raw = [p for p in re.findall(r"[^\s,\.]+(?:\.)?", cleaned) if p.strip("-.")]
    items: list[tuple[str, bool]] = []
    for p in raw:
        has_dot = p.endswith(".")
        tok = p.rstrip(".").replace("-", "")
        if not tok:
            continue
        is_initial = len(tok) == 1 and (has_dot or tok.isupper())
        items.append((tok, is_initial))
    while items and items[-1][0].lower() in SUFFIXES:
        items.pop()
    if not items:
        return None

    # Guard against trailing single-letter initials (e.g., "A. A. Diaz V.", "Revathy B. S.")
    if len(items) >= 2 and items[-1][1]:
        j = len(items) - 1
        while j >= 0 and items[j][1]:
            j -= 1
        if j > 0:
            i = j
            while i > 1 and not items[i - 1][1] and items[i - 1][0].lower() in PARTICLES:
                i -= 1
            given = [t.lower() for t, _ in items[:i]] + [t.lower() for t, _ in items[j + 1:]]
            surname = " ".join(t for t, _ in items[i:j + 1]).lower()
            return given, surname
        if j == 0:
            return [t.lower() for t, _ in items[1:]], items[0][0].lower()

    i = len(items) - 1
    while i > 1 and not items[i - 1][1] and items[i - 1][0].lower() in PARTICLES:
        i -= 1
    return [t.lower() for t, _ in items[:i]], " ".join(t for t, _ in items[i:]).lower()


def _middle_initials(name: str, given: list[str]) -> tuple[set[str], set[str]]:
    """Return (all_middle_initials, hyphenated_second_given_initials) for a full-name spelling."""
    space_mids = {t[0] for t in given[1:] if t}
    hyphen_mids: set[str] = set()
    # Check raw first token for hyphenated compound given name (e.g. "Hans-Rudolf", "Dong-Sheng")
    raw = [p for p in re.findall(r"[^\s,\.]+(?:\.)?", _clean_raw_name(name)) if p.strip("-.")]
    if raw and "-" in raw[0]:
        parts = [p.strip(".") for p in raw[0].split("-") if p.strip(".")]
        if len(parts) >= 2 and len(parts[0]) > 1 and parts[1]:
            hyphen_mids.add(parts[1][0].lower())
    return space_mids | hyphen_mids, hyphen_mids


def parse(name: str, umlaut_targets: set[str] | None = None) -> tuple[list[str], str] | None:
    """(given-name tokens, surname) in folded lowercase, with corpus-aware umlaut folding."""
    pr = split_name(name)
    if not pr:
        return None
    return ([umlauts(t, umlaut_targets) for t in pr[0]], umlauts(pr[1], umlaut_targets))


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", fold(s).lower()).strip("-") or "author"


def _collect_umlaut_targets(names) -> set[str]:
    targets: set[str] = set()
    for s in names:
        clean_s = re.sub(r"[\x00-\x1f\x7f]+", "", s)
        for tok in re.findall(r"[^\s,\.]+", clean_s):
            low = tok.lower()
            if any(c in low for c in "üöäø"):
                cleaned = fold(low).replace("-", "").rstrip(".")
                if cleaned:
                    targets.add(cleaned)
    return targets


def _fallback_key(s: str, pr: tuple[list[str], str] | None) -> str:
    if s in SPLIT_SPELLINGS:
        return SPLIT_SPELLINGS[s]
    if not pr:
        return "x:" + _clean_raw_name(s).lower()
    given, surname = pr
    if not given:
        return f"{surname}|"
    first = given[0]
    if len(first) == 1:
        mid = given[1][0] if len(given) > 1 and given[1] else None
        return f"{surname}|{first}|{mid}" if mid else f"{surname}|{first}"
    return f"{surname}|{first}"


def build_identities(
    papers: list[dict],
    aliases: dict[str, list[str]] | None = None,
) -> tuple[dict[str, str], dict[str, dict], dict]:
    """Map every author occurrence to an identity key.

    Initial-only spellings (unless explicitly curated in `aliases`) are resolved PER PAPER and merged
    into a full-name identity only when that specific paper shares coauthor support with the candidate,
    preventing uncorroborated or cross-paper-pooled false merges.

    Returns (string -> default_key, key -> {name, slug, variants, count}, resolver_ctx).
    `resolver_ctx["paper_key_of"]` maps `(paper_id, raw_author_string) -> key`.
    """
    spellings: Counter = Counter(a for p in papers for a in p["authors"])
    extra_names = list(aliases or {}) + [a for vs in (aliases or {}).values() for a in vs]
    umlaut_targets = _collect_umlaut_targets(list(spellings) + extra_names)

    parsed = {s: parse(s, umlaut_targets) for s in spellings}

    # Pre-map curated PI aliases (both full-name variants and explicit initial-only aliases from groups.yaml)
    full_alias_map: dict[str, str] = {}
    curated_alias_keys: dict[str, str] = {}
    if aliases:
        for canonical, alts in aliases.items():
            cpr = parse(canonical, umlaut_targets)
            if not cpr or not cpr[0]:
                continue
            ck = _fallback_key(canonical, cpr)
            for alt in alts:
                apr = parse(alt, umlaut_targets)
                if not apr or not apr[0]:
                    continue
                ak = _fallback_key(alt, apr)
                if ak != ck:
                    if len(apr[0][0]) > 1 and len(cpr[0][0]) > 1:
                        full_alias_map[ak] = ck
                    curated_alias_keys[ak] = ck

    # Flatten alias chains
    for table in (full_alias_map, curated_alias_keys):
        for k in list(table):
            seen = {k}
            cur = table[k]
            while cur in table and cur not in seen:
                seen.add(cur)
                cur = table[cur]
            table[k] = cur

    full_by_initial: dict[tuple[str, str], Counter] = defaultdict(Counter)
    mids_by_full: dict[tuple[str, str], set[str]] = defaultdict(set)
    hyphen_mids_by_full: dict[tuple[str, str], set[str]] = defaultdict(set)
    full_mids_by_full: dict[tuple[str, str], set[str]] = defaultdict(set)
    full_key_of_raw: dict[str, str] = {}
    for s, pr in parsed.items():
        if s in SPLIT_SPELLINGS:
            continue
        if pr and pr[0] and len(pr[0][0]) > 1:
            first, surname = pr[0][0], pr[1]
            ck = full_alias_map.get(f"{surname}|{first}", f"{surname}|{first}")
            full_key_of_raw[s] = ck
            full_by_initial[(first[0], surname)][ck] += spellings[s]
            all_m, hyp_m = _middle_initials(s, pr[0])
            mids_by_full[(ck, surname)] |= all_m
            hyphen_mids_by_full[(ck, surname)] |= hyp_m
            full_mids_by_full[(ck, surname)] |= {t for t in pr[0][1:] if len(t) > 1}

    # Build per-identity coauthor (first_initial, surname) sets from full-name papers
    coauthors_by_full: dict[str, set[tuple[str, str]]] = defaultdict(set)
    for p in papers:
        auths = p["authors"]
        if len(auths) < 2:
            continue
        p_tags = [
            (a, (parsed[a][0][0][0], parsed[a][1]) if (parsed.get(a) and parsed[a][0]) else None)
            for a in auths
        ]
        all_tags = {tag for _, tag in p_tags if tag}
        for a, tag in p_tags:
            ck = full_key_of_raw.get(a)
            if ck:
                others = all_tags - ({tag} if tag else set())
                if others:
                    coauthors_by_full[ck] |= others

    def _has_coauthor_support(
        paper_co: set[tuple[str, str]],
        full_co: set[tuple[str, str]],
        min_shared: int = 1,
    ) -> bool:
        shared = paper_co & full_co
        return sum(len(full_by_initial.get(tag, ())) <= 1 for tag in shared) >= min_shared

    # Resolve every (paper_id, author_str) occurrence per paper
    paper_key_of: dict[tuple[str, str], str] = {}
    raw_resolved_counts: dict[str, Counter] = defaultdict(Counter)
    variants: dict[str, Counter] = defaultdict(Counter)
    paper_counts: Counter = Counter()

    for p in papers:
        pid = p["id"]
        auths = p["authors"]
        p_tags = [
            (a, (parsed[a][0][0][0], parsed[a][1]) if (parsed.get(a) and parsed[a][0]) else None)
            for a in auths
        ]
        all_tags = {tag for _, tag in p_tags if tag}
        seen_keys_in_paper: set[str] = set()

        for a, tag in p_tags:
            pr = parsed.get(a)
            if a in SPLIT_SPELLINGS:
                k = SPLIT_SPELLINGS[a]
            elif a in full_key_of_raw:
                k = full_key_of_raw[a]
            else:
                base_k = _fallback_key(a, pr)
                if base_k in curated_alias_keys:
                    k = curated_alias_keys[base_k]
                else:
                    k = base_k
                    if pr and pr[0] and len(pr[0][0]) == 1:
                        given, surname = pr
                        first = given[0]
                        mid = given[1][0] if len(given) > 1 and given[1] else None
                        fulls = full_by_initial.get((first, surname))
                        if fulls:
                            if len(fulls) == 1 and len(given) > 1 and len(given[1]) > 1:
                                only_ck = next(iter(fulls))
                                if given[1] in full_mids_by_full.get((only_ck, surname), ()):
                                    k = only_ck
                            if k == base_k and len(auths) >= 2:
                                paper_co = all_tags - ({tag} if tag else set())
                                if paper_co:
                                    if mid is not None:
                                        mid_table = hyphen_mids_by_full if _is_hyphen_mid_initial(a) else mids_by_full
                                        cands = Counter({ck: cnt for ck, cnt in fulls.items() if mid in mid_table.get((ck, surname), ())})
                                    else:
                                        cands = fulls
                                    if cands:
                                        min_shared = 2 if (mid is None and len(fulls) >= 2) else 1
                                        co_matched = Counter({
                                            ck: cnt for ck, cnt in cands.items()
                                            if _has_coauthor_support(paper_co, coauthors_by_full.get(ck, set()), min_shared)
                                        })
                                        if co_matched:
                                            best, n = co_matched.most_common(1)[0]
                                            if len(co_matched) == 1 or n >= 0.95 * sum(co_matched.values()):
                                                k = best
            k = curated_alias_keys.get(k, k)
            paper_key_of[(pid, a)] = k
            raw_resolved_counts[a][k] += 1
            variants[k][a] += 1
            if k not in seen_keys_in_paper:
                seen_keys_in_paper.add(k)
                paper_counts[k] += 1

    # Default string -> key map (for legacy callers / non-paper lookup): most frequent resolved key per raw string
    key_of: dict[str, str] = {
        s: raw_resolved_counts[s].most_common(1)[0][0]
        for s in spellings
    }

    # Display name: sanitized most frequent spelling, preferring full names and clean raw strings
    ids: dict[str, dict] = {}
    used_slugs: set[str] = set()
    for key in sorted(variants, key=lambda k: (-paper_counts[k], k)):
        v = variants[key]

        def rank(s: str):
            pr = parsed.get(s)
            full = bool(pr and pr[0] and len(pr[0][0]) > 1)
            clean_s = _clean_display_name(s)
            is_clean = (clean_s == s.strip())
            return (full, is_clean, v[s], len(clean_s))

        best_raw = max(v, key=rank)
        name = _clean_display_name(best_raw) or best_raw
        given, surname = split_name(name) or ([], key.partition("|")[0])
        slug = slugify(f"{given[0]} {surname}") if given else slugify(surname)
        base, k = slug, 2
        while slug in used_slugs:
            slug, k = f"{base}-{k}", k + 1
        used_slugs.add(slug)
        ids[key] = {"name": name, "slug": slug, "variants": sorted(v), "count": paper_counts[key]}

    ctx = {
        "umlaut_targets": umlaut_targets,
        "full_alias_map": full_alias_map,
        "alias_remap": curated_alias_keys,
        "key_of": key_of,
        "paper_key_of": paper_key_of,
    }
    return key_of, ids, ctx


def resolve_identity(name: str, ctx: dict) -> str | None:
    """Resolve any author name (such as a group PI or alias) using the same rules and alias map as build_identities()."""
    key_of = ctx.get("key_of") or {}
    if name in key_of:
        return key_of[name]
    pr = parse(name, ctx.get("umlaut_targets"))
    if not pr or not pr[0]:
        return None
    full_alias_map = ctx.get("full_alias_map") or {}
    alias_remap = ctx.get("alias_remap") or {}
    k = _fallback_key(name, pr)
    k = full_alias_map.get(k, k)
    return alias_remap.get(k, k)


def identity_key(name: str) -> str | None:
    """Fallback standalone identity key (prefer resolve_identity with build_identities context)."""
    if name in SPLIT_SPELLINGS:
        return SPLIT_SPELLINGS[name]
    pr = parse(name)
    if not pr or not pr[0]:
        return None
    if len(pr[0][0]) == 1 and len(pr[0]) > 1 and pr[0][1]:
        return f"{pr[1]}|{pr[0][0]}|{pr[0][1][0]}"
    return f"{pr[1]}|{pr[0][0]}"

