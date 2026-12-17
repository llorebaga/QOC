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

## 🚧 Phase 2 — Field map & knowledge base (in progress)

Goal: the reference part of the site. Someone new to the field can start at the map and
understand any area; an expert can use it as a quick reference.

- [x] Taxonomy v1 — checked against ~2000 recent arXiv control papers; 8 topics added
      (QCPOP, propagation methods, Floquet engineering, Lyapunov/MPC, linear quantum systems,
      bosonic control, pulse-level compilation, control electronics) → **10 families, 50 topics**
- [x] Bibliography system: `data/references.yaml`, entries generated from Crossref/arXiv by
      `tools/refs.py` (never typed by hand); `refs.py check` validates
- [x] Article format: `content/topics/<id>.md` — Markdown + LaTeX, `[@key]` citations,
      `[[topic]]` cross-links, key papers, software; the build fails on unknown keys/topics
- [x] Topic pages for all 50 topics (article or "not written yet" + related topics)
- [x] Interactive field map (D3 force layout, family clusters, hover neighbours, search, zoom)
- [x] **Algorithms family written** (10 articles) — *awaiting expert review*
- [x] **Foundations family written** (5 articles: controllability, problem formulation & figures of merit,
      Pontryagin's maximum principle, geometric & time-optimal control, control landscapes) — *awaiting review*
- [x] **Speed limits & complexity family written** (2 articles: quantum speed limits, control complexity) — *awaiting review*
- [x] **Robust control family written** (4 articles: robust & ensemble control, composite pulses,
      dynamical decoupling, filter functions) — *awaiting review*
- [x] **Analytic & adiabatic design family written** (5 articles: shortcuts to adiabaticity, adiabatic passage,
      DRAG, Floquet engineering, Lyapunov/tracking/MPC) — *awaiting review*
- [x] **Learning & closed-loop family written** (3 articles: closed-loop & in-situ optimization,
      reinforcement & machine learning, system identification) — *awaiting review*
- [x] **Open systems & feedback family written** (4 articles: open-system control, reservoir engineering,
      measurement-based feedback, linear quantum systems & coherent feedback) — *awaiting review*
- [x] **Many-body & large systems family written** (3 articles: many-body optimal control, variational
      algorithms & QAOA as control, bosonic & continuous-variable control) — *awaiting review*
- [x] **Tasks family written** (6 articles: gate synthesis, state preparation & transfer, sensing & metrology,
      quantum thermodynamics, quantum error correction, pulse-level compilation) — *awaiting review*
- [x] **Platforms family written** (8 articles: superconducting circuits, trapped ions, neutral atoms & Rydberg
      arrays, ultracold atoms, spins, molecules, photonics & optomechanics, control electronics) — *awaiting review*
- [x] **Every topic of the map has an article (50)**
- [ ] Review of the written articles (all 50 are drafts)

## 🚧 Phase 3 — arXiv paper tracker (built; awaiting review)

- [x] `tools/fetch_arxiv.py`: month-by-month harvest of arXiv, validated query strategy
      (API used as a superset pre-filter; 0/75 misses against a full month of quant-ph)
- [x] Transparent selection rule in `qocsite/selection.py`, documented on the About page
- [x] Archive of every QOC paper since 2000 in `data/papers/<year>.json` (2020+ harvested first; 2000–2019 back-filled)
- [x] Daily GitHub Action (`.github/workflows/papers.yml`) fetching the last 14 days and committing
- [x] Papers-per-year chart on the home page, regenerated at every build
- [x] Topic classifier: phrase rules per topic (`data/classifier.yaml`, `qocsite/classify.py`), tuned on 60
      hand-labelled papers, evaluated blind on 120 others — 60% precision, 82% recall, 89% of papers with ≥1 correct topic
- [x] Papers page: newest first, filters by topic and year, full-text search (abstracts loaded on demand)
- [x] Author pages: every author → all their tracked papers, topics and co-authors (name variants merged when unambiguous)
- [x] Atom feeds (all papers and one per topic); weekly digest page; recent papers on every topic page
- [x] Interactive topic trends page (`/papers/trends/`): multi-topic comparison over time (counts or share %) and
      sortable 50-topic sparkline table (2026-11-23)

## 🚧 Phase 4 — Research groups map (first version built)

- [x] `data/groups.yaml`, maintained with `tools/groups.py`: PIs, institution, website;
      city, country and coordinates generated from the institution's Wikidata entry (never typed by hand)
- [x] Every entry checked automatically: the website loads and names every PI (`groups.py check`)
- [x] Topics and platforms derived from the PIs' tracked papers (not self-descriptions); PIs linked to author pages
- [x] World map (Leaflet with Natural Earth country outlines, no tiles; marker clustering) with filters by topic and platform,
      synchronized with the group list; one page per group with topics and recent papers
- [x] Seed: 37 well-known groups in 12 countries
- [x] 29 groups added from the participants of AQuTe25 ("Advances in Quantum Control", MPI-PKS Dresden, July 2025):
      every participant mapped to their PI, added when the PI's tracked papers match and a website names the PI.
      Not added (2026-10-14): Puebla (UC3M), Napolitano (USP), Schlagheck (Liège), Misguich (IPhT) — no group page
      found; Auffèves, Saenz — no matching papers; participants whose PI could not be identified: Candeloro, Cangemi,
      Chakraborty, Gago Encinas, Giergiel, Gupta, Hijano Mendizabal, Iakoupov, Joseph, Kirchberg, Onah, Pagot, Usui,
      Veroni, Zeng
- [x] 9 more groups (2026-10-15), each with matching tracked papers and a website naming the PI: Vitanov (Sofia),
      QUANTIC (Mirrahimi and the other PIs on the team's people page, Inria/ENS Paris; Rouchon keeps his own entry),
      Petersen (ANU), Dong (now at UTS, since 2025), Schulte-Herbrüggen (TUM, MCQST page), Pupillo (ISIS Strasbourg),
      Pechen (Steklov Institute), Paternostro (Palermo, also QUB) and Guérin (ICB Dijon); Motzoi added as a PI of
      PGI-8 (head of a PGI-8 department). Not added: Laflamme — died in June 2025; Sherson — now in Aarhus's
      Department of Management, last tracked paper 2020; Turinici, Khaneja — no tracked papers since 2019 / 2016
- [ ] Grow the list (candidates still to be verified: Goerz, Machnes, Shermer, …)

## 🚧 Phase 5 — Open problems (first version built)

- [x] `content/problems/<id>.md`: precise statement, why it matters, known results, status (open / partial
      progress / solved) with its justification, topics, and the paper(s) that pose the problem; validated by the build
- [x] Index page with status and topic filters; one page per problem; problems listed on their topic pages
- [x] First four problems, each posed in a published paper — *awaiting expert review*:
      traps in control landscapes for $N \ge 3$ (partial), single-control ensemble controllability beyond qubits
      (open), whether a classical speed limit survives quantization (partial), Agrachev's universal minimum-time gap
      (solved, by combining Gauthier–Rossi 2021 with Gorodski–Lange–Lytchak–Mendes)
- [x] Two more (2026-10-14), after a literature check that they are still open: minimal pulse count of universal
      dynamical decoupling (Θ(K) vs Θ(K²)), and Malvetti's conjecture on time-optimal cooling of two qubits — *awaiting review*
- [x] Six more (2026-11-23), bringing the section to 12 problems across 17 topics and 8 families — *awaiting review*:
      barren plateaus vs. classical simulability (open; Cerezo et al. 2025), exact controllability of the
      multidimensional bilinear Schrödinger equation (open; Beauchard / Duca–Nersesyan / Koch et al. 2022),
      reachable states of controlled Markovian systems coupled to a thermal bath (partial; vom Ende / Lostaglio–Korzekwa /
      Koch et al. 2022), structure of time-optimal QAOA and quantum annealing schedules (partial; Brady et al. 2021 /
      Campos Venuti et al. 2021), the Bukov–Sels–Polkovnikov geometric speed limit for accessible state preparation
      (solved/refuted; Goll–Bukov–Ribeiro 2026), and maximum speed-up of qudit purification by measurement-based
      feedback (solved; Combes et al. 2010 / Combes & Wiseman 2011)
- [x] Keyword search on `/open-problems/`, related-problems sidebar, Atom feed (`/open-problems/feed.xml`), and
      "propose a problem" route (2026-11-23)
- [x] Twelve more (2026-12-03), expanding the section to 24 problems (9 open, 11 partial, 4 solved) across all
      10 taxonomy families and 36 topics, plus area/family filter pills, posing-paper provenance on cards, and
      TOC scroll-spy — *awaiting review*:
      non-Markovian vs. Markovian reachable sets (open; Glaser et al. 2015 / Koch 2016 / Koch et al. 2022),
      whether many-body control in the thermodynamic limit requires cooling (open; Koch et al. 2022),
      adiabatic simultaneous operator controllability of ensembles (open; Koch et al. 2022),
      global optimality and tractability of coherent quantum LQG feedback control (open; Nurdin–James–Petersen 2009 /
      Vladimirov–Petersen 2013),
      sample complexity of model-free RL in quantum-observable environments (open; Sivak et al. 2022),
      Heisenberg-limited Hamiltonian learning without short-time or fast interleaved control (partial; Huang et al. 2023 /
      Bakshi et al. 2024 / Shin–Lee–Oh 2026),
      Heisenberg-limited noisy quantum metrology without noiseless ancillas or full QEC (partial; Zhou et al. 2018 /
      Zhou 2024 / Liu–Yang 2025),
      characterizing achievable multivariate composite pulses and M-QSP (partial; Low–Yoder–Chuang 2016 / Rossi–Chuang 2022 /
      Mori–Mizuta–Fujii 2024 / Ito et al. 2026),
      computability and certified global optimization complexity of QOC (partial; Bondar–Pechen 2020 / Bondar et al. 2025),
      generic pure states as unique steady states of quasi-local dissipative dynamics (partial; Karuvade et al. 2018),
      traversing many-body quantum phase transitions with local counterdiabatic driving (partial; Guéry-Odelin et al. 2019 /
      Claeys et al. 2019 / Balducci et al. 2026), and
      bias-preserving CNOT gates in finite-level vs. bosonic qubits (solved; Aliferis–Preskill 2008 / Guillaud–Mirrahimi 2019 /
      Puri et al. 2020)
- [x] Ten more (2026-12-17), expanding the section to 34 problems (12 open, 18 partial, 4 solved) across all 10
      taxonomy areas and 44 topics, adding sort controls and added/updated dates on `/open-problems/`, and updating four
      existing entries with 2025–2026 results (`control-landscape-traps`, `noisy-metrology-restricted-control`,
      `optimal-schedules-qaoa-annealing`, `local-counterdiabatic-phase-transitions`) — *awaiting review*:
      controllability under thermodynamically consistent dissipation (open; Koch et al. 2022 / Kallush–Dann–Kosloff
      2022), minimal number of controls for multi-parameter ensemble controllability (open; Koch et al. 2022 / Chen
      2019), minimum control dimension and bandwidth–time complexity (open; Lloyd–Montangero 2014 / Müller et al. 2022),
      exact time-optimal multi-qubit ($n \ge 3$) gate synthesis (partial; Khaneja–Brockett–Glaser 2002 / Nielsen et al.
      2006), tight, attainable, trajectory-independent open-system QSLs (partial; Deffner–Campbell 2017 / Pires et al.
      2016 / Larsen et al. 2026), global convergence of quantum Lyapunov control for degenerate systems (partial;
      Mirrahimi–Rouchon–Turinici 2005 / Wang–Schirmer 2010), exact analytic DRAG leakage elimination in fast,
      frequency-crowded multilevel qubits (partial; Theis et al. 2018 / Hyyppä et al. 2024), scalable fast multi-qubit
      entangling gates in large trapped-ion chains (partial; Grzesiak et al. 2020 / Peleg et al. 2026), optimal control
      and leakage suppression with binary SFQ pulses (partial; McDermott–Vavilov 2014 / Liebermann–Wilhelm 2016), and
      fundamental limits of quantum battery charging power (partial; Campaioli et al. 2017, 2024 / Sarkar–Mathew–Ghosh
      2026)
- [ ] Expert review of the 34 problems and continued curation as new results appear

## ✅ Phase 6 — Resources & Hardware Hamiltonians (built 2026-10-14, extended 2026-11-23)

- [x] Software directory (`data/resources.yaml`): 30 packages, every URL verified (note: Qiskit Dynamics is archived
      and Qiskit Pulse was removed in Qiskit 2.0)
- [x] Hardware Hamiltonians library (`data/hamiltonians.yaml`, `/hamiltonians/`): 12 realistic control models across
      6 architectures (superconducting, trapped ions, neutral atoms, spins/defects, AMO, many-body/NMR) with parameter
      tables, benchmark tasks, QuTiP/Julia starter code, JSON export, and topic cross-links (2026-11-23)
- [x] Essential reading: reviews, tutorials, theses, textbooks, landmark papers
- [x] Glossary of terms and notation (33 terms)
- [x] Timeline of the field (21 milestones)
- [ ] Possibly: events (conferences, schools)

## Phase 7 — Public launch

- [x] Licences: CC BY 4.0 for content (`LICENSE-CONTENT`), MIT for code (`LICENSE`); arXiv metadata excluded (2026-10-15)
- [x] Contribution guide (`CONTRIBUTING.md`) + issue templates (`add-group`, `propose-open-problem`, `report-error`) (2026-11-23)
- [x] Unified site-wide search palette (`/` or `⌘K`, static `search-index.json`), Research groups & Hamiltonians cross-linked
      onto topic pages, cleaner home page, interactive physics explorers (DRAG, DD filter functions, counterdiabatic STA),
      and `tools/status.py` (2026-11-23)
- [x] Visual & site-outline refresh (2026-12-17): optical teal/cobalt/copper palette in light and dark themes (logo
      regenerated via `tools/make_logo.py`), streamlined home page with split hero, drifting chirped-pulse/GRAPE canvas,
      interactive RK4 Bloch-sphere stage (Shaped π, DRAG π/2, Composite BB1), live stat ledger, and papers-per-year
      chart (omitting lower sections already reachable from the top menu), plus 3-column footer surfacing
      sub-pages/feeds/JSON and consistent eyebrows/badges on `/map/`, `/resources/`, and `/groups/`
- [x] Repository public; GitHub Pages deployment at https://llorebaga.github.io/QOC/ (2026-10-14, earlier than planned)
- [ ] Possibly a custom domain
- [x] SEO metadata (descriptions, canonical URLs, Open Graph / Twitter cards), social card
      (`tools/make_social_card.py`), `sitemap.xml` (2026-10-15)
- [ ] Submit the sitemap to search engines (needs the owner's Search Console account)
- [ ] Accessibility audit (automated checks done 2026-10-15: headings, labels, alt text, links; manual pass to do)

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
