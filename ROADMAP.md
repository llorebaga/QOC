# QOC roadmap

The project is built in phases. Each phase is finished and reviewed before the next starts.

---

## ✅ Phase 1 — Foundations

- [x] Private GitHub repository
- [x] Logo: "QOC" wordmark with a control pulse running through the letters (`tools/make_logo.py`)
- [x] Design system: colour tokens (light/dark), typography, components, one colour per taxonomy family
- [x] Static-site generator (`build.py`): Jinja2 templates, YAML data, taxonomy validation, dev server
- [x] Home page, About page with roadmap, placeholder pages for every section, 404
- [x] Draft taxonomy of the field (`data/taxonomy.yaml`) — **10 families, 42 topics** — shown on `/map/`
- [x] CI: build check on every push

## ✅ Phase 2 — Field map & knowledge base

Goal: the reference part of the site. Someone new to the field can start at the map and
understand any area; an expert can use it as a quick reference.

- [x] Taxonomy v1 — checked against ~2000 recent arXiv control papers; 8 topics added
      (QCPOP, propagation methods, Floquet engineering, Lyapunov/MPC, linear quantum systems,
      bosonic control, pulse-level compilation, control electronics) → **10 families, 50 topics**
- [x] Bibliography system: `data/references.yaml`, entries generated from Crossref/arXiv by
      `tools/refs.py` (never typed by hand); `refs.py check` validates
- [x] Article format: `content/topics/<id>.md` — Markdown + LaTeX, `[@key]` citations,
      `[[topic]]` cross-links, key papers, software; the build fails on unknown keys/topics
- [x] Topic pages for all 50 topics (article + related topics)
- [x] Interactive field map (D3 force layout, family clusters, hover neighbours, search, zoom)
- [x] **All 10 taxonomy families written** (50/50 topics across Algorithms, Foundations, Speed limits & complexity,
      Robust control, Analytic & adiabatic design, Learning & closed-loop, Open systems & feedback, Many-body & large
      systems, Tasks, and Platforms)
- [x] **Every topic of the map has an article (50)**
- [x] Multi-round independent adversarial review of mathematics, physics, citations (`tools/refs.py check`: 734 entries, 0 problems), and prose across all 50 articles (2026-12-18)

## ✅ Phase 3 — arXiv paper tracker

- [x] `tools/fetch_arxiv.py`: month-by-month harvest of arXiv, validated query strategy
      (API used as a superset pre-filter; 0/75 misses against a full month of quant-ph)
- [x] Transparent selection rule in `qocsite/selection.py`
- [x] Archive of every QOC paper since 2000 in `data/papers/<year>.json` (7,664 papers as of 2026-12-18)
- [x] Daily GitHub Action (`.github/workflows/papers.yml`) fetching the last 14 days and committing
- [x] Papers-per-year chart on the home page, regenerated at every build
- [x] Topic classifier: phrase rules per topic (`data/classifier.yaml`, `qocsite/classify.py`), tuned on 60
      hand-labelled papers, evaluated blind on 120 others — 60% precision, 82% recall, 89% of papers with ≥1 correct topic
- [x] Papers page: newest first, filters by topic and year, full-text search (abstracts loaded on demand)
- [x] Author pages: every author → all their tracked papers, topics and co-authors, with per-paper unambiguous
      coauthor-corroborated disambiguation (`qocsite/authors.py`) and zero false merges verified across all 7,664 papers
- [x] Weekly digest page and recent papers on every topic page (raw XML/JSON links removed from public UI)
- [x] Interactive topic trends page (`/papers/trends/`): multi-topic comparison over time (counts or share %) and
      sortable 50-topic sparkline table (2026-11-23)

## ✅ Phase 4 — Research groups map

- [x] `data/groups.yaml`, maintained with `tools/groups.py`: PIs, institution, website;
      city, country and coordinates generated from the institution's Wikidata entry (or pinned for branch campuses)
- [x] Every entry checked automatically (`tools/groups.py check`): HTTPS URLs, valid QIDs, coordinates, and PI verification
- [x] Topics and platforms derived from the PIs' tracked papers; all 172 PIs linked to author pages with exact paper-count parity
- [x] World map (Leaflet with Natural Earth country outlines, no tiles; marker clustering) with filters by topic and platform,
      synchronized with the group list; one page per group with topics and recent papers
- [x] Grown from 37 seed groups to **159 active groups across 33 countries** (2026-12-18), with global coverage across
      Europe, North America, East/South Asia, Oceania, South America, and Africa

## ✅ Phase 5 — Open problems

- [x] `content/problems/<id>.md`: precise statement, why it matters, known results, status (open / partial
      progress / solved) with its justification, topics, and the paper(s) that pose the problem; validated by the build
- [x] Index page with status, area/family, sort, and topic filters; keyword search; one page per problem; problems listed on their topic pages
- [x] Expanded from 4 → 12 → 24 → **34 open problems** (12 open, 18 partial, 4 solved) across all 10 taxonomy areas and
      44 topics (2026-12-17), with 2025–2026 results verified against primary sources and independent physics/citation review (2026-12-18)

## ✅ Phase 6 — Benchmarks, Models & Resources

- [x] Unified **Benchmarks** section (`/benchmarks/`, `data/benchmarks.yaml`, `data/hamiltonians.yaml`, `static/js/benchmarks.js`)
      styled after Hans Mittelmann's optimization benchmarks, separating **Methods**, **Architectures** (8 hardware platforms),
      and **Models & Tasks** (20 verified physical control Hamiltonians with QuTiP/Python and Julia starter code, Hermitian-checked
      and Python-vs-Julia parity-verified, plus `/hamiltonians/` backward-compatibility redirects) (2026-12-18)
- [x] Mittelmann Ranking engine (shifted geometric mean, performance profiles, competition ties, infidelity thresholds) ready to
      display live `llorebaga/Benchmark_QOC` suites once connected
- [x] Software directory (`data/resources.yaml`), essential reading, glossary of terms and notation, and field timeline
- [ ] Possibly: events (conferences, schools)

## ✅ Phase 7 — Public launch & independent review

- [x] Licences: CC BY 4.0 for content (`LICENSE-CONTENT`), MIT for code (`LICENSE`); arXiv metadata excluded (2026-10-15)
- [x] Contribution guide (`CONTRIBUTING.md`), issue templates, and formal email contribution box on `/about/#contribute`
      (`llorebaga@gmail.com`) (2026-12-18)
- [x] Unified site-wide search palette (`/` or `⌘K`), interactive physics explorers (DRAG, DD filter functions,
      counterdiabatic STA), and `tools/status.py`
- [x] Visual & copy polish (2026-12-17–18): optical teal/cobalt/copper palette in light and dark themes, streamlined home page
      with RK4 Bloch-sphere stage and stat ledger, concise visitor-focused copy across all pages (arXiv-scraping boilerplate and
      raw Atom/JSON links removed), regenerated 1200×630 social card (`tools/make_social_card.py`), SEO metadata, and `sitemap.xml`
- [x] 7-round independent adversarial audits across Physics/Math, Design/UX/Mobile/Dark Mode/WCAG 2.1 AA (133 headless
      Chromium viewport/theme/reflow checks, 0px overflow), Citations (734 verified), People/Groups (159 groups, 0 false merges),
      and Benchmarks/Hamiltonians — all domains passed with **0 Critical, 0 Major** (2026-12-18)
- [x] Repository public; GitHub Pages deployment at https://llorebaga.github.io/QOC/
- [ ] Possibly a custom domain and Search Console sitemap submission

---

### Notes & decisions

- **Early publication:** the repository was made public and the site deployed on 2026-10-14, before the rest of
  Phase 7 (licences, contribution guide, SEO, accessibility audit), which is still to do.
- **No Node toolchain:** the build is pure Python so that it runs anywhere with `pip install`.
- **Open problems — remaining candidates to verify next** (each needs a paper that poses it): non-adiabatic holonomic
  gate robustness bounds; tight quantum-control bounds on neutral-atom Rydberg blockade gates with finite blockade
  strength; exact sample complexity of closed-loop Hamiltonian learning under SPAM noise.
- **Open problems — checked and rejected (2026-10-14), so they are not re-researched:** O(D) vs O(D²) speed-up of
  feedback purification of qudits (Combes et al. 2010) — solved, O(D²), Combes & Wiseman PRX 2011 *(added as a solved
  entry on 2026-11-23)*; linear-time GZZ gates (Baßler–Heinrich–Kliesch 2024, Conjecture 16) — Garcia de Andoin & Sanz
  (PRR 2026) prove an improved $\ell_2$ upper bound for sparse couplings, leaving dense-graph optimality subtle;
  error scaling of universally robust DD (Genov et al. 2017) — proved for even n, D'Alessandro et al. 2026;
  necessity of the "infection" criterion for spin networks and global optimality of the Jandura–Pupillo Rydberg CZ
  gate — not posed as open problems in the literature.
