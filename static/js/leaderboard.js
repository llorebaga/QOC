/* QOC — interactive QOCBench leaderboard (Vanilla JS, inline SVG, zero hardcoded scores). */
(function () {
  "use strict";

  const root = document.querySelector("[data-lb]");
  const dataEl = document.getElementById("lb-data");
  if (!root || !dataEl) return;

  const DATA = JSON.parse(dataEl.textContent);
  const BASE = root.dataset.base || "/";
  const u = (p) => BASE + String(p || "").replace(/^\/+/, "");
  const NS = "http://www.w3.org/2000/svg";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Theme-aware CSS token colors (adapt automatically to light and dark modes). */
  const SOLVER_COLORS = {
    "grape": "var(--fam-algorithms)",
    "goat": "var(--fam-analytic)",
    "group": "var(--fam-robust)",
    "krotov": "var(--fam-many-body)",
    "analytic-calibrated": "var(--fam-open-systems)",
    "dcrab": "var(--fam-learning)",
    "cmaes": "var(--fam-limits)",
    "grape-robust": "var(--fam-robust)",
    "goat-robust": "var(--fam-analytic)",
    "group-robust": "var(--fam-foundations)",
    "dcrab-robust": "var(--fam-learning)",
    "cmaes-robust": "var(--fam-limits)",
    "grape-ff": "var(--fam-open-systems)",
    "grape-open": "var(--fam-open-systems)",
    "closed-loop-spsa": "var(--fam-algorithms)",
    "closed-loop-analytic": "var(--fam-open-systems)",
    "closed-loop-cmaes": "var(--fam-robust)",
    "closed-loop-dcrab": "var(--fam-learning)",
    "open-loop-grape": "var(--fam-platforms)",
  };
  const FALLBACK_COLORS = ["var(--accent)", "var(--fam-tasks)", "var(--fam-platforms)", "var(--fam-foundations)", "var(--fam-many-body)"];
  const solverColor = (sk, idx = 0) => SOLVER_COLORS[sk] || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
  const solverMeta = (sk) => (DATA.solvers && DATA.solvers[sk]) || { label: sk, family: "Solver", topic: "", short: "" };
  const taskMeta = (tk) => (DATA.tasks && DATA.tasks[tk]) || { id: tk, problem_id: tk.split(":")[0], label: tk, architecture: "", architecture_label: "", gate: "", objective: "", objective_label: "", note: "" };

  function fmt(v) {
    if (v === null || v === undefined || !Number.isFinite(Number(v))) return "—";
    const x = Number(v);
    if (x === 0) return "0";
    const ax = Math.abs(x);
    if (ax >= 1e-2 && ax < 100) return Number(x.toPrecision(3)).toString();
    return x.toExponential(2).replace("e-0", "e-").replace("e+0", "e+");
  }
  function fmtRatio(r) {
    if (!Number.isFinite(r)) return "—";
    if (r >= 1000) return `${Math.round(r).toLocaleString()}×`;
    if (r >= 10) return `${r.toFixed(1)}×`;
    return `${r.toFixed(2)}×`;
  }
  function fmtPlain(v, digits = 4) {
    if (v === null || v === undefined || !Number.isFinite(Number(v))) return "—";
    return Number(Number(v).toPrecision(digits)).toString();
  }
  function solverLink(sk, showSwatch = false) {
    const m = solverMeta(sk);
    const sw = showSwatch ? `<span class="lb-swatch" style="background:${solverColor(sk)}"></span>` : "";
    const txt = m.topic
      ? `<a class="trends-tlink" href="${esc(u(`topics/${m.topic}/`))}" title="${esc(m.short)}">${esc(m.label)}</a>`
      : `<span title="${esc(m.short)}">${esc(m.label)}</span>`;
    return `<span class="lb-solver-cell">${sw}${txt}</span>`;
  }
  function taskLink(tk) {
    const t = taskMeta(tk);
    return `<a class="trends-tlink" href="${esc(u(`hamiltonians/${t.problem_id}/`))}" title="${esc(t.note)}">${esc(t.label)}</a>` +
      `<span class="lb-task-sub">${esc(t.architecture_label)} · ${esc(t.gate)}</span>`;
  }
  function el(tag, attrs = {}, parent = null) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) n.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  function placeTip(tip, wrap, svgX, svgY, vbW, vbH) {
    tip.hidden = false;
    const rect = wrap.getBoundingClientRect();
    const px = (svgX / vbW) * rect.width;
    const py = (svgY / vbH) * rect.height;
    const tw = tip.offsetWidth || 200;
    const th = tip.offsetHeight || 80;
    const left = px + 14 + tw > rect.width ? Math.max(4, px - tw - 14) : px + 14;
    const top = Math.max(4, Math.min(rect.height - th - 4, py - th * 0.4));
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  /* Copy buttons (delegated) */
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy-target]");
    if (!btn) return;
    const target = root.querySelector(btn.dataset.copyTarget);
    if (!target) return;
    const done = () => {
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = prev; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(target.textContent).then(done).catch(() => {});
    }
  });

  /* URL-synced state */
  const params = new URLSearchParams(location.search);
  const VALID_TRACKS = new Set(["nominal", "robust", "closed-loop", "mintime", "open-system"]);
  const state = {
    track: VALID_TRACKS.has(params.get("track")) ? params.get("track") : "nominal",
    budget: DATA.budgets.includes(params.get("budget")) ? params.get("budget") : DATA.budgets[DATA.budgets.length - 1],
    arch: params.get("arch") && DATA.architectures[params.get("arch")] ? params.get("arch") : "",
    obj: params.get("obj") || "",
    view: "verified",
    sortKey: "within10",
    sortDir: -1,
    hiSolver: params.get("solver") && DATA.solvers[params.get("solver")] ? params.get("solver") : "",
    focusTask: params.get("task") && DATA.tasks[params.get("task")] ? params.get("task") : "",
    oobTask: DATA.suites.robust[DATA.suites.robust.length - 1],
    clTask: "rydberg-blockade-cz:default",
    envKey: Object.keys(DATA.certificates.envelopes)[0],
    finderLang: "cli",
  };
  if (state.focusTask) {
    if (DATA.suites.robust.includes(state.focusTask)) state.oobTask = state.focusTask;
    if (DATA.suites.closed_loop.includes(state.focusTask)) state.clTask = state.focusTask;
  }

  function syncUrl() {
    const q = new URLSearchParams();
    if (state.track !== "nominal") q.set("track", state.track);
    if (state.budget !== DATA.budgets[DATA.budgets.length - 1]) q.set("budget", state.budget);
    if (state.arch) q.set("arch", state.arch);
    if (state.obj) q.set("obj", state.obj);
    if (state.hiSolver) q.set("solver", state.hiSolver);
    if (state.focusTask) q.set("task", state.focusTask);
    history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
  }

  /* ------------------------------------------------------------ 1. Method finder */
  const fRegime = root.querySelector("[data-f-regime]");
  const fArch = root.querySelector("[data-f-arch]");
  const fTask = root.querySelector("[data-f-task]");
  const fBudget = root.querySelector("[data-f-budget]");
  const fWinner = root.querySelector("[data-f-winner]");
  const fCode = root.querySelector("[data-f-code-active]");
  const fLangBtns = [...root.querySelectorAll("[data-f-lang]")];

  const REGIME_SUITE = {
    "nominal": "nominal",
    "robust": "robust",
    "colored": "colored",
    "closed-loop": "closed_loop",
    "mintime": "mintime",
    "open-system": "open_system",
  };
  const REGIME_INFO = {
    "nominal": { metric: "verified 1−F", budgetFixed: null, cliReg: "nominal" },
    "robust": { metric: "sealed static 1−F", budgetFixed: "3,000 PE (fixed)", cliReg: "robust" },
    "colored": { metric: "1/f & OU 1−F", budgetFixed: "3,000 PE (fixed)", cliReg: "colored" },
    "closed-loop": { metric: "true hidden 1−F", budgetFixed: "400 queries × 2,000 shots", cliReg: "closed-loop" },
    "mintime": { metric: "T* (ε = 10⁻⁴)", budgetFixed: "1,000 PE/trial", cliReg: "mintime" },
    "open-system": { metric: "Lindblad 1−F", budgetFixed: "3,000 PE (fixed)", cliReg: "open-system" },
  };

  function scoresForFinder(reg, tk, budget) {
    let raw = {};
    if (reg === "nominal") raw = (DATA.nominal[budget] && DATA.nominal[budget][tk]) || {};
    else if (reg === "robust") raw = DATA.robust_static[tk] || {};
    else if (reg === "colored") raw = DATA.robust_colored[tk] || {};
    else if (reg === "closed-loop") raw = DATA.closed_loop[tk] || {};
    else if (reg === "mintime") raw = (DATA.mintime[tk] && DATA.mintime[tk].solvers) || {};
    else if (reg === "open-system") raw = DATA.open_system[tk] || {};
    return Object.entries(raw)
      .filter(([sk, st]) => sk !== "grape-ff-unreg" && st && Number.isFinite(Number(st.median)))
      .map(([sk, st]) => ({ sk, ...st, median: Number(st.median) }))
      .sort((a, b) => a.median - b.median || a.sk.localeCompare(b.sk));
  }

  function populateFinderArchs() {
    const reg = fRegime.value;
    const tks = DATA.suites[REGIME_SUITE[reg]] || [];
    const archs = [...new Set(tks.map((tk) => taskMeta(tk).architecture))];
    const prev = fArch.value;
    fArch.innerHTML = `<option value="">All architectures (${archs.length})</option>` +
      archs.map((a) => `<option value="${esc(a)}">${esc(DATA.architectures[a] || a)}</option>`).join("");
    fArch.value = archs.includes(prev) ? prev : "";
    populateFinderTasks();
  }

  function populateFinderTasks() {
    const reg = fRegime.value;
    const arch = fArch.value;
    const tks = (DATA.suites[REGIME_SUITE[reg]] || []).filter((tk) => !arch || taskMeta(tk).architecture === arch);
    const prev = fTask.value;
    fTask.innerHTML = tks.map((tk) => {
      const t = taskMeta(tk);
      return `<option value="${esc(tk)}">${esc(t.label)} — ${esc(t.gate)}</option>`;
    }).join("");
    if (state.focusTask && tks.includes(state.focusTask) && !prev) fTask.value = state.focusTask;
    else if (tks.includes(prev)) fTask.value = prev;
    else if (tks.length) fTask.value = tks[0];
    populateFinderBudgets();
  }

  function populateFinderBudgets() {
    const info = REGIME_INFO[fRegime.value];
    if (info.budgetFixed) {
      fBudget.innerHTML = `<option value="fixed">${esc(info.budgetFixed)}</option>`;
      fBudget.disabled = true;
    } else {
      const prev = fBudget.value;
      fBudget.innerHTML = DATA.budgets.map((b) => `<option value="${esc(b)}">${Number(b).toLocaleString()} PE</option>`).join("");
      fBudget.disabled = false;
      fBudget.value = DATA.budgets.includes(prev) ? prev : state.budget;
    }
    renderFinder();
  }

  function renderFinder() {
    const reg = fRegime.value;
    const tk = fTask.value;
    const budget = fBudget.disabled ? "3000" : fBudget.value;
    const info = REGIME_INFO[reg];
    const tm = taskMeta(tk);
    const ranked = scoresForFinder(reg, tk, budget);
    if (!ranked.length) {
      fWinner.innerHTML = `<p class="muted">No benchmark rows for this selection.</p>`;
      return;
    }
    const top = ranked[0];
    const sm = solverMeta(top.sk);
    const cert = DATA.certificates.mintime[tk];
    const certHtml = cert
      ? `<span class="lb-cert-pill" title="${esc(cert.assumptions)}">DNPO T* ≥ ${esc(fmtPlain(cert.t_cert, 4))} (${esc((cert.t_cert_ratio * 100).toFixed(0))}% T₀)</span>`
      : "";
    const rangeTxt = Number.isFinite(top.min) && Number.isFinite(top.max) && top.n > 1
      ? `range [${fmt(top.min)}, ${fmt(top.max)}] over ${top.n} seeds`
      : `${top.n || 1} seed`;
    const runners = ranked.slice(1, 5).map((r, i) => {
      const rel = reg === "mintime"
        ? `+${((r.median / top.median - 1) * 100).toFixed(0)}%`
        : fmtRatio(r.median / Math.max(top.median, 1e-12));
      return `<li><span class="r-idx">#${i + 2}</span><span>${solverLink(r.sk)}</span><span class="r-val">${esc(fmt(r.median))}</span><span class="r-rel">${esc(rel)}</span></li>`;
    }).join("");
    const caveats = [];
    if (tm.note) caveats.push(tm.note);
    if (reg === "robust" && tk === "transmon-single-qubit:robust" && top.sk === "grape-ff") {
      const unreg = DATA.robust_static[tk]["grape-ff-unreg"];
      if (unreg) caveats.push(`Reported GRAPE-FF uses design leakage_weight=0.05 (unregularized GRAPE-FF: ${fmt(unreg.median)} on the 5-level verified ensemble).`);
    }
    const caveatHtml = caveats.length
      ? `<div class="lb-caveat"><strong>Task note:</strong> ${esc(caveats.join(" "))} <a href="${esc(u(`hamiltonians/${tm.problem_id}/`))}">Model details →</a></div>`
      : "";

    fWinner.innerHTML = `
      <div class="lb-winner-top">
        <span class="lb-rank-pill">#1 Recommended</span>
        <span class="ham-arch">${esc(sm.family)}</span>
        ${certHtml}
      </div>
      <div class="lb-winner-title">
        <h3>${sm.topic ? `<a href="${esc(u(`topics/${sm.topic}/`))}">${esc(sm.label)}</a>` : esc(sm.label)}</h3>
        <span class="lb-winner-score">${esc(fmt(top.median))}</span>
      </div>
      <p class="lb-winner-meta">${esc(info.metric)} · ${esc(rangeTxt)} · ${esc(sm.short)}</p>
      <ol class="lb-runners">${runners}</ol>
      ${caveatHtml}
    `;

    const [pid, vr] = tk.split(":");
    let cli = "";
    let py = "";
    if (reg === "closed-loop") {
      cli = `# Instant recommendation\nqocbench recommend ${tk} --regime closed-loop\n\n# Live calibration tournament (400 queries x 2000 shots)\nqocbench find-best ${tk} --regime closed-loop --queries 400 --shots 2000`;
      py = `import qocbench as qb\n\nprob = qb.get_problem(${JSON.stringify(pid)}, ${JSON.stringify(vr)})\nres = qb.run_closed_loop(prob, ${JSON.stringify(top.sk)}, max_queries=400, n_shots=2000, seed=0)\nprint(f"true 1-F = {res.true_infidelity:.3e}")`;
    } else if (top.sk === "grape-ff" && pid === "transmon-single-qubit") {
      cli = `# Instant recommendation\nqocbench recommend ${tk} --regime ${info.cliReg}\n\n# Run live equal-budget tournament\nqocbench find-best ${tk} --regime ${info.cliReg} --budget 3000`;
      py = `import qocbench as qb\n\nprob = qb.get_problem(${JSON.stringify(pid)}, ${JSON.stringify(vr)})\nsolver = qb.FilterFunctionGRAPESolver(leakage_weight=0.05)\nsol = solver.solve(prob, seed=0, budget=qb.Budget(max_pe=3000))\nprint(qb.evaluate(prob, sol.pulse))`;
    } else {
      cli = `# Instant recommendation\nqocbench recommend ${tk} --regime ${info.cliReg} --budget ${budget}\n\n# Run live equal-budget tournament & save winning pulse\nqocbench find-best ${tk} --regime ${info.cliReg} --budget ${budget} --save-pulse best.npz`;
      py = `import qocbench as qb\n\n# 1. Instant lookup from bundled reference baselines\nprint(qb.recommend(${JSON.stringify(tk)}, regime=${JSON.stringify(info.cliReg)}, budget_pe=${budget}).format_text())\n\n# 2. Run the winning solver directly\nprob = qb.get_problem(${JSON.stringify(pid)}, ${JSON.stringify(vr)})\nsol = qb.get_solver(${JSON.stringify(top.sk)}).solve(prob, seed=0, budget=qb.Budget(max_pe=${budget}))`;
    }
    fCode.textContent = state.finderLang === "cli" ? cli : py;
  }

  fRegime.addEventListener("change", populateFinderArchs);
  fArch.addEventListener("change", populateFinderTasks);
  fTask.addEventListener("change", () => { renderFinder(); });
  fBudget.addEventListener("change", renderFinder);
  fLangBtns.forEach((b) => b.addEventListener("click", () => {
    state.finderLang = b.dataset.fLang;
    fLangBtns.forEach((x) => {
      const on = x.dataset.fLang === state.finderLang;
      x.setAttribute("aria-selected", String(on));
      x.setAttribute("aria-pressed", String(on));
    });
    renderFinder();
  }));
  if (state.focusTask) {
    if (DATA.suites.nominal.includes(state.focusTask) && state.track === "nominal") fRegime.value = "nominal";
    else if (DATA.suites.robust.includes(state.focusTask) && state.track === "robust") fRegime.value = "robust";
    else if (DATA.suites.closed_loop.includes(state.focusTask) && state.track === "closed-loop") fRegime.value = "closed-loop";
    else if (DATA.suites.mintime.includes(state.focusTask) && state.track === "mintime") fRegime.value = "mintime";
    else if (DATA.suites.open_system.includes(state.focusTask) && state.track === "open-system") fRegime.value = "open-system";
  } else if (state.track in REGIME_SUITE) {
    fRegime.value = state.track;
  }
  populateFinderArchs();

  /* ------------------------------------------------------------ Tabs */
  const tabBtns = [...root.querySelectorAll("[data-lb-tabs] [data-track]")];
  const panels = [...root.querySelectorAll("[data-panel]")];
  const rendered = new Set();

  function selectTrack(tr, pushUrl = true) {
    state.track = VALID_TRACKS.has(tr) ? tr : "nominal";
    tabBtns.forEach((b) => {
      const on = b.dataset.track === state.track;
      b.setAttribute("aria-selected", String(on));
      b.setAttribute("aria-pressed", String(on));
    });
    panels.forEach((p) => { p.hidden = p.dataset.panel !== state.track; });
    if (!rendered.has(state.track)) {
      rendered.add(state.track);
      if (state.track === "nominal") renderNominal();
      else if (state.track === "robust") renderRobust();
      else if (state.track === "closed-loop") renderClosedLoop();
      else if (state.track === "mintime") renderMinTime();
      else if (state.track === "open-system") renderOpenSystem();
    }
    if (pushUrl) syncUrl();
  }
  tabBtns.forEach((b) => b.addEventListener("click", () => selectTrack(b.dataset.track)));

  /* ------------------------------------------------------------ 2. Nominal track */
  const NOM_SOLVER_ORDER = ["grape", "goat", "group", "krotov", "analytic-calibrated", "dcrab", "cmaes"];
  function nominalSolvers(b) {
    const seen = new Set();
    for (const tk of DATA.suites.nominal) {
      const row = (DATA.nominal[b] && DATA.nominal[b][tk]) || {};
      Object.keys(row).forEach((s) => seen.add(s));
    }
    return [...NOM_SOLVER_ORDER.filter((s) => seen.has(s)), ...[...seen].filter((s) => !NOM_SOLVER_ORDER.includes(s)).sort()];
  }

  function initNominalControls() {
    const bWrap = root.querySelector("[data-nom-budgets]");
    bWrap.innerHTML = DATA.budgets.map((b) =>
      `<button type="button" class="problem-filter-btn" data-b="${esc(b)}" aria-pressed="${b === state.budget}">${Number(b).toLocaleString()}</button>`
    ).join("");
    bWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-b]");
      if (!btn) return;
      state.budget = btn.dataset.b;
      [...bWrap.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.b === state.budget)));
      renderNominal();
      syncUrl();
    });

    const objs = [...new Map(DATA.suites.nominal.map((tk) => {
      const t = taskMeta(tk);
      return [t.objective, t.objective_label];
    })).entries()];
    const objSel = root.querySelector("[data-nom-obj]");
    objSel.innerHTML = `<option value="">All objectives</option>` +
      objs.map(([k, l]) => `<option value="${esc(k)}">${esc(l)}</option>`).join("");
    objSel.value = state.obj;
    objSel.addEventListener("change", () => { state.obj = objSel.value; renderNominal(); syncUrl(); });

    const aWrap = root.querySelector("[data-nom-archs]");
    const archs = [...new Set(DATA.suites.nominal.map((tk) => taskMeta(tk).architecture))];
    aWrap.innerHTML = `<button type="button" class="problem-filter-btn" data-a="" aria-pressed="${!state.arch}">All <span>${DATA.suites.nominal.length}</span></button>` +
      archs.map((a) => {
        const cnt = DATA.suites.nominal.filter((tk) => taskMeta(tk).architecture === a).length;
        return `<button type="button" class="problem-filter-btn" data-a="${esc(a)}" aria-pressed="${state.arch === a}">${esc(DATA.architectures[a] || a)} <span>${cnt}</span></button>`;
      }).join("");
    aWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-a]");
      if (!btn) return;
      state.arch = btn.dataset.a;
      [...aWrap.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.a === state.arch)));
      renderNominal();
      syncUrl();
    });

    const vWrap = root.querySelector("[data-nom-view]");
    vWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-view]");
      if (!btn) return;
      state.view = btn.dataset.view;
      [...vWrap.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.view === state.view)));
      renderNominalMatrix();
    });
  }
  initNominalControls();

  function filteredNominalTasks() {
    return DATA.suites.nominal.filter((tk) => {
      const t = taskMeta(tk);
      return (!state.arch || t.architecture === state.arch) && (!state.obj || t.objective === state.obj);
    });
  }

  function renderNominal() {
    const tks = filteredNominalTasks();
    const b = state.budget;
    const solvers = nominalSolvers(b);
    root.querySelector("[data-nom-count]").textContent = `(${tks.length} ${tks.length === 1 ? "task" : "tasks"} · ${Number(b).toLocaleString()} PE)`;

    const bestByTask = {};
    for (const tk of tks) {
      const row = (DATA.nominal[b] && DATA.nominal[b][tk]) || {};
      const vals = solvers.map((s) => row[s] && row[s].median).filter((x) => Number.isFinite(x));
      bestByTask[tk] = vals.length ? Math.min(...vals) : NaN;
    }

    const rows = solvers.map((sk) => {
      let cov = 0, wins = 0, within10 = 0, logSum = 0;
      const vals = [];
      const ratios = [];
      for (const tk of tks) {
        const cell = DATA.nominal[b] && DATA.nominal[b][tk] && DATA.nominal[b][tk][sk];
        if (!cell || !Number.isFinite(cell.median)) continue;
        cov++;
        vals.push(cell.median);
        const r = Math.max(cell.median, 1e-10) / Math.max(bestByTask[tk], 1e-10);
        ratios.push(r);
        logSum += Math.log(Math.max(r, 1.0));
        if (Math.max(cell.median, 1e-10) <= Math.max(bestByTask[tk], 1e-10) * (1 + 1e-9)) wins++;
        if (r <= 10.0) within10++;
      }
      vals.sort((a, c) => a - c);
      const med = vals.length ? (vals.length % 2 ? vals[(vals.length - 1) / 2] : 0.5 * (vals[vals.length / 2 - 1] + vals[vals.length / 2])) : NaN;
      const gmean = cov ? Math.exp(logSum / cov) : Infinity;
      const wall = solverMeta(sk).median_wall_s ?? Infinity;
      return { sk, label: solverMeta(sk).label, family: solverMeta(sk).family, cov, total: tks.length, wins, within10, gmean, med, wall, ratios };
    });

    const cmp = (a, c) => {
      const k = state.sortKey;
      const d = state.sortDir;
      if (k === "label") return d * a.label.localeCompare(c.label);
      const av = a[k], cv = c[k];
      if (av !== cv) return d * ((av > cv ? 1 : -1));
      if (a.gmean !== c.gmean) return a.gmean - c.gmean;
      return c.wins - a.wins;
    };
    rows.sort(cmp);

    const arrow = (k) => state.sortKey === k ? (state.sortDir < 0 ? " ↓" : " ↑") : "";
    const tbl = root.querySelector("[data-nom-summary]");
    tbl.innerHTML = `
      <thead><tr>
        <th>#</th>
        <th><button type="button" data-sort="label">Solver${arrow("label")}</button></th>
        <th>Family</th>
        <th class="num"><button type="button" data-sort="cov">Coverage${arrow("cov")}</button></th>
        <th class="num"><button type="button" data-sort="wins">Wins${arrow("wins")}</button></th>
        <th class="num"><button type="button" data-sort="within10">Within 10×${arrow("within10")}</button></th>
        <th class="num"><button type="button" data-sort="gmean">Geom. ratio${arrow("gmean")}</button></th>
        <th class="num"><button type="button" data-sort="med">Median 1−F${arrow("med")}</button></th>
        <th class="num"><button type="button" data-sort="wall">Wall (3k PE)${arrow("wall")}</button></th>
      </tr></thead>
      <tbody>
        ${rows.map((r, i) => `
          <tr class="lb-table-row-click${state.hiSolver === r.sk ? " is-selected" : ""}" data-pick-solver="${esc(r.sk)}">
            <td class="lb-cell-mono muted">${i + 1}</td>
            <td>${solverLink(r.sk, true)}</td>
            <td class="lb-fam-tag">${esc(r.family)}</td>
            <td class="num lb-cell-mono">${r.cov}/${r.total}</td>
            <td class="num lb-cell-mono">${r.wins}</td>
            <td class="num lb-cell-mono">${r.within10}/${r.total}</td>
            <td class="num lb-cell-mono">${Number.isFinite(r.gmean) ? esc(fmtRatio(r.gmean)) : "—"}</td>
            <td class="num lb-cell-mono">${esc(fmt(r.med))}</td>
            <td class="num lb-cell-mono">${Number.isFinite(r.wall) ? `${r.wall.toFixed(1)} s` : "—"}</td>
          </tr>
        `).join("")}
      </tbody>
    `;
    tbl.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
      const k = btn.dataset.sort;
      if (state.sortKey === k) state.sortDir *= -1;
      else {
        state.sortKey = k;
        state.sortDir = (k === "gmean" || k === "med" || k === "wall" || k === "label") ? 1 : -1;
      }
      renderNominal();
    }));
    tbl.querySelectorAll("[data-pick-solver]").forEach((tr) => tr.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      state.hiSolver = state.hiSolver === tr.dataset.pickSolver ? "" : tr.dataset.pickSolver;
      renderNominal();
      syncUrl();
    }));

    renderDolanMore(rows, tks.length);
    renderNominalMatrix();
  }

  function renderDolanMore(rows, nTasks) {
    const svg = root.querySelector("[data-dm-svg]");
    const wrap = root.querySelector("[data-dm-wrap]");
    const tip = root.querySelector("[data-dm-tip]");
    const leg = root.querySelector("[data-dm-legend]");
    svg.innerHTML = "";
    tip.hidden = true;
    const W = 840, H = 310, ml = 56, mr = 24, mt = 18, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const maxLog = 4; // tau in [1, 1e4]
    const xOf = (logT) => ml + (logT / maxLog) * pw;
    const yOf = (frac) => mt + (1 - frac) * ph;

    [0, 0.25, 0.5, 0.75, 1.0].forEach((f) => {
      const y = yOf(f);
      el("line", { x1: ml, y1: y, x2: W - mr, y2: y, class: f === 0 ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x: ml - 8, y: y + 4, "text-anchor": "end", class: "lb-tick" }, svg);
      t.textContent = `${Math.round(f * 100)}%`;
    });
    [0, 1, 2, 3, 4].forEach((p) => {
      const x = xOf(p);
      el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: p === 0 ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = p === 0 ? "1×" : (p === 1 ? "10×" : `10^${p}×`);
    });
    const xl = el("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = "Factor τ above best solver (log scale)";
    const yl = el("text", { x: 15, y: mt + ph / 2, "text-anchor": "middle", transform: `rotate(-90 15 ${mt + ph / 2})`, class: "lb-axis-label" }, svg);
    yl.textContent = "Tasks solved within τ";

    const N = 120;
    const grid = Array.from({ length: N + 1 }, (_, i) => (i / N) * maxLog);
    const fracAt = (r, logT) => nTasks ? r.ratios.filter((x) => Math.log10(Math.max(x, 1)) <= logT + 1e-12).length / nTasks : 0;

    rows.forEach((r, idx) => {
      const pts = grid.map((lt) => `${xOf(lt).toFixed(1)},${yOf(fracAt(r, lt)).toFixed(1)}`).join(" ");
      const cls = "lb-curve" + (state.hiSolver ? (state.hiSolver === r.sk ? " is-hi" : " is-dim") : "");
      el("polyline", { points: pts, stroke: solverColor(r.sk, idx), class: cls }, svg);
    });

    leg.innerHTML = rows.map((r, idx) => `
      <li><button type="button" class="lb-legend-btn" style="--tc:${solverColor(r.sk, idx)}" data-leg-s="${esc(r.sk)}" aria-pressed="${state.hiSolver === r.sk}">
        <span class="lb-swatch" style="background:${solverColor(r.sk, idx)}"></span>${esc(r.label)}
      </button></li>
    `).join("");
    leg.querySelectorAll("[data-leg-s]").forEach((b) => b.addEventListener("click", () => {
      state.hiSolver = state.hiSolver === b.dataset.legS ? "" : b.dataset.legS;
      renderNominal();
      syncUrl();
    }));

    const cursor = el("line", { x1: ml, y1: mt, x2: ml, y2: mt + ph, class: "trend-cursor", visibility: "hidden" }, svg);
    const hit = el("rect", { x: ml, y: mt, width: pw, height: ph, fill: "transparent", style: "cursor:crosshair" }, svg);
    hit.addEventListener("pointermove", (e) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * W;
      const lt = Math.max(0, Math.min(maxLog, ((sx - ml) / pw) * maxLog));
      const cx = xOf(lt);
      cursor.setAttribute("x1", cx);
      cursor.setAttribute("x2", cx);
      cursor.setAttribute("visibility", "visible");
      const tau = Math.pow(10, lt);
      const ranked = rows.map((r, idx) => ({ r, idx, f: fracAt(r, lt) })).sort((a, c) => c.f - a.f || a.r.gmean - c.r.gmean);
      tip.innerHTML = `<strong>τ = ${esc(fmtRatio(tau))}</strong>` + ranked.map(({ r, idx, f }) =>
        `<div class="tt-row"><span class="tt-dot" style="background:${solverColor(r.sk, idx)}"></span><span>${esc(r.label)}</span><span style="margin-left:auto;font-family:var(--font-mono)">${Math.round(f * 100)}% (${Math.round(f * nTasks)}/${nTasks})</span></div>`
      ).join("");
      placeTip(tip, wrap, cx, mt + 20, W, H);
    });
    hit.addEventListener("pointerleave", () => { cursor.setAttribute("visibility", "hidden"); tip.hidden = true; });
  }

  function renderNominalMatrix() {
    const tks = filteredNominalTasks();
    const b = state.budget;
    const solvers = nominalSolvers(b);
    const isDes = state.view === "design";
    const tbl = root.querySelector("[data-nom-matrix]");
    tbl.innerHTML = `
      <thead><tr>
        <th class="is-sticky">Task</th>
        ${solvers.map((s) => `<th class="num">${esc(solverMeta(s).label)}</th>`).join("")}
      </tr></thead>
      <tbody>
        ${tks.map((tk) => {
          const row = (DATA.nominal[b] && DATA.nominal[b][tk]) || {};
          const vals = solvers.map((s) => row[s] ? (isDes ? row[s].design_median : row[s].median) : NaN).filter(Number.isFinite);
          const best = vals.length ? Math.min(...vals) : NaN;
          return `<tr class="${state.focusTask === tk ? "is-focus" : ""}">
            <td class="is-sticky">${taskLink(tk)}</td>
            ${solvers.map((s) => {
              const c = row[s];
              if (!c) return `<td class="num lb-cell-na" title="Out of regime for analytic protocol">n/a</td>`;
              const v = isDes ? c.design_median : c.median;
              const isBest = Number.isFinite(best) && v <= best * (1 + 1e-9);
              const lift = (!isDes && c.design_median > 0) ? c.median / c.design_median : 1;
              const warn = (!isDes && lift >= 10) ? `<span class="lb-cell-warn">▲${lift >= 100 ? Math.round(lift) : lift.toFixed(0)}×</span>` : "";
              const title = `Verified: ${fmt(c.median)} [${fmt(c.min)}, ${fmt(c.max)}] (${c.n} seeds) | Design: ${fmt(c.design_median)}` +
                (lift >= 1.5 ? ` | Lift ratio: ${fmtRatio(lift)}` : "");
              return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}" title="${esc(title)}">${esc(fmt(v))}${warn}</td>`;
            }).join("")}
          </tr>`;
        }).join("")}
      </tbody>
    `;
  }

  /* ------------------------------------------------------------ 3. Robust & Colored */
  function renderRobust() {
    const tks = DATA.suites.robust;
    const solverSet = new Set();
    tks.forEach((tk) => Object.keys(DATA.robust_static[tk] || {}).forEach((s) => { if (s !== "grape-ff-unreg") solverSet.add(s); }));
    const preferred = ["grape-ff", "grape-robust", "goat-robust", "group-robust", "dcrab-robust", "cmaes-robust", "grape", "goat", "group", "dcrab", "cmaes"];
    const solvers = [...preferred.filter((s) => solverSet.has(s)), ...[...solverSet].filter((s) => !preferred.includes(s)).sort()];

    const bestByTask = {};
    tks.forEach((tk) => {
      const vals = solvers.map((s) => DATA.robust_static[tk][s]?.median).filter(Number.isFinite);
      bestByTask[tk] = Math.min(...vals);
    });
    const summary = solvers.map((sk) => {
      let wins = 0, w10 = 0, ls = 0, cov = 0;
      const vals = [];
      tks.forEach((tk) => {
        const c = DATA.robust_static[tk][sk];
        if (!c || !Number.isFinite(c.median)) return;
        cov++; vals.push(c.median);
        const r = Math.max(c.median, 1e-10) / Math.max(bestByTask[tk], 1e-10);
        ls += Math.log(Math.max(r, 1));
        if (Math.max(c.median, 1e-10) <= Math.max(bestByTask[tk], 1e-10) * (1 + 1e-9)) wins++;
        if (r <= 10) w10++;
      });
      vals.sort((a, b) => a - b);
      const med = vals.length ? (vals.length % 2 ? vals[(vals.length - 1) / 2] : 0.5 * (vals[vals.length / 2 - 1] + vals[vals.length / 2])) : NaN;
      return { sk, cov, wins, w10, gmean: cov ? Math.exp(ls / cov) : Infinity, med };
    }).sort((a, b) => b.w10 - a.w10 || a.gmean - b.gmean);

    root.querySelector("[data-rob-summary]").innerHTML = `
      <thead><tr><th>#</th><th>Solver</th><th>Family</th><th>Cost</th><th class="num">Wins</th><th class="num">Within 10×</th><th class="num">Geom. ratio</th><th class="num">Median 1−F</th></tr></thead>
      <tbody>${summary.map((r, i) => `
        <tr>
          <td class="lb-cell-mono muted">${i + 1}</td>
          <td>${solverLink(r.sk, true)}</td>
          <td class="lb-fam-tag">${esc(solverMeta(r.sk).family)}</td>
          <td class="lb-cell-mono muted">${esc(solverMeta(r.sk).cost)}</td>
          <td class="num lb-cell-mono">${r.wins}/${tks.length}</td>
          <td class="num lb-cell-mono">${r.w10}/${tks.length}</td>
          <td class="num lb-cell-mono">${esc(fmtRatio(r.gmean))}</td>
          <td class="num lb-cell-mono">${esc(fmt(r.med))}</td>
        </tr>`).join("")}
      </tbody>`;

    root.querySelector("[data-rob-matrix]").innerHTML = `
      <thead><tr><th class="is-sticky">Task</th>${solvers.map((s) => `<th class="num">${esc(solverMeta(s).label)}</th>`).join("")}</tr></thead>
      <tbody>${tks.map((tk) => `
        <tr class="${state.focusTask === tk ? "is-focus" : ""}">
          <td class="is-sticky">${taskLink(tk)}</td>
          ${solvers.map((s) => {
            const c = DATA.robust_static[tk][s];
            if (!c) return `<td class="num lb-cell-na">—</td>`;
            const isBest = c.median <= bestByTask[tk] * (1 + 1e-9);
            const star = (tk === "transmon-single-qubit:robust" && s === "grape-ff") ? "*" : "";
            const title = `${fmt(c.median)} [${fmt(c.min)}, ${fmt(c.max)}] (${c.n} seeds)`;
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}" title="${esc(title)}">${esc(fmt(c.median))}${star}</td>`;
          }).join("")}
        </tr>`).join("")}
      </tbody>`;

    const unreg = DATA.robust_static["transmon-single-qubit:robust"]?.["grape-ff-unreg"];
    root.querySelector("[data-rob-footnote]").textContent = unreg
      ? `* On Transmon X_π (drift), GRAPE-FF uses design-model leakage regularization (leakage_weight = 0.05); unregularized GRAPE-FF scores ${fmt(unreg.median)} on the 5-level verified static ensemble due to |3⟩/|4⟩ leakage.`
      : "";

    // Colored noise table
    const colTks = DATA.suites.colored;
    const colSolvers = ["grape", "grape-robust", "grape-ff"];
    root.querySelector("[data-col-table]").innerHTML = `
      <thead><tr><th>Task</th>${colSolvers.map((s) => `<th class="num">${esc(solverMeta(s).label)}</th>`).join("")}<th class="num">GRAPE-robust / GRAPE-FF</th></tr></thead>
      <tbody>${colTks.map((tk) => {
        const row = DATA.robust_colored[tk] || {};
        const best = Math.min(...colSolvers.map((s) => row[s]?.median).filter(Number.isFinite));
        const ratio = (row["grape-robust"] && row["grape-ff"]) ? row["grape-robust"].median / Math.max(row["grape-ff"].median, 1e-12) : NaN;
        const rCls = ratio >= 1 ? "lb-gain-good" : "lb-gain-bad";
        return `<tr>
          <td>${taskLink(tk)}</td>
          ${colSolvers.map((s) => {
            const c = row[s];
            const isBest = c && c.median <= best * (1 + 1e-9);
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}" title="${c ? esc(`[${fmt(c.min)}, ${fmt(c.max)}]`) : ""}">${esc(fmt(c?.median))}</td>`;
          }).join("")}
          <td class="num lb-cell-mono ${rCls}">${Number.isFinite(ratio) ? esc(fmtRatio(ratio)) : "—"}</td>
        </tr>`;
      }).join("")}</tbody>`;

    // OOB selector & chart
    const oobBtns = root.querySelector("[data-oob-tasks]");
    oobBtns.innerHTML = tks.map((tk) =>
      `<button type="button" class="problem-filter-btn" data-ot="${esc(tk)}" aria-pressed="${tk === state.oobTask}">${esc(taskMeta(tk).label)}</button>`
    ).join("");
    oobBtns.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ot]");
      if (!b) return;
      state.oobTask = b.dataset.ot;
      [...oobBtns.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.ot === state.oobTask)));
      renderOobChart();
    });
    renderOobChart();
  }

  function renderOobChart() {
    const tk = state.oobTask;
    const scales = DATA.oob_scales;
    const bySc = DATA.robust_oob[tk] || {};
    const solvers = ["grape-ff", "grape-robust", "grape"].filter((s) => scales.some((sc) => bySc[sc]?.[s]));
    const allVals = [];
    solvers.forEach((s) => scales.forEach((sc) => { const v = bySc[sc]?.[s]?.median; if (Number.isFinite(v) && v > 0) allVals.push(v); }));
    const minL = Math.floor(Math.log10(Math.min(...allVals, 1e-5)) - 0.15);
    const maxL = Math.ceil(Math.log10(Math.max(...allVals, 1e-1)) + 0.1);

    const svg = root.querySelector("[data-oob-svg]");
    const wrap = root.querySelector("[data-oob-wrap]");
    const tip = root.querySelector("[data-oob-tip]");
    svg.innerHTML = "";
    tip.hidden = true;
    const W = 840, H = 300, ml = 62, mr = 28, mt = 18, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xOf = (i) => ml + (i / Math.max(1, scales.length - 1)) * pw;
    const yOf = (v) => mt + ((maxL - Math.log10(Math.max(v, 10 ** minL))) / Math.max(1, maxL - minL)) * ph;

    for (let p = minL; p <= maxL; p++) {
      const y = yOf(10 ** p);
      el("line", { x1: ml, y1: y, x2: W - mr, y2: y, class: p === minL ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x: ml - 8, y: y + 4, "text-anchor": "end", class: "lb-tick" }, svg);
      t.textContent = `10^${p}`;
    }
    scales.forEach((sc, i) => {
      const x = xOf(i);
      el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: sc === "1.0" ? "lb-refline" : "lb-grid" }, svg);
      const t = el("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = `${sc}×`;
      if (sc === "1.0") {
        const rl = el("text", { x: x + 4, y: mt + 12, class: "lb-reflabel" }, svg);
        rl.textContent = "training box";
      }
    });
    const xl = el("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = `Noise-box scale s (${taskMeta(tk).label})`;
    const yl = el("text", { x: 16, y: mt + ph / 2, "text-anchor": "middle", transform: `rotate(-90 16 ${mt + ph / 2})`, class: "lb-axis-label" }, svg);
    yl.textContent = "Held-out 1−F (log scale)";

    solvers.forEach((s, idx) => {
      const pts = [];
      scales.forEach((sc, i) => {
        const v = bySc[sc]?.[s]?.median;
        if (Number.isFinite(v) && v > 0) pts.push([xOf(i), yOf(v), v]);
      });
      el("polyline", { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "), stroke: solverColor(s, idx), class: "lb-curve" }, svg);
      pts.forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 4.2, fill: solverColor(s, idx), stroke: "var(--bg-elev)", "stroke-width": 1.5 }, svg));
    });

    root.querySelector("[data-oob-legend]").innerHTML = solvers.map((s, idx) =>
      `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:${solverColor(s, idx)}"></span>${esc(solverMeta(s).label)}</span></li>`
    ).join("");

    const cursor = el("line", { x1: ml, y1: mt, x2: ml, y2: mt + ph, class: "trend-cursor", visibility: "hidden" }, svg);
    const hit = el("rect", { x: ml - 10, y: mt, width: pw + 20, height: ph, fill: "transparent", style: "cursor:crosshair" }, svg);
    hit.addEventListener("pointermove", (e) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * W;
      let bi = 0, bd = Infinity;
      scales.forEach((_, i) => { const d = Math.abs(xOf(i) - sx); if (d < bd) { bd = d; bi = i; } });
      const sc = scales[bi];
      const cx = xOf(bi);
      cursor.setAttribute("x1", cx); cursor.setAttribute("x2", cx); cursor.setAttribute("visibility", "visible");
      tip.innerHTML = `<strong>Scale s = ${esc(sc)}×</strong>` + solvers.map((s, idx) =>
        `<div class="tt-row"><span class="tt-dot" style="background:${solverColor(s, idx)}"></span><span>${esc(solverMeta(s).label)}</span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmt(bySc[sc]?.[s]?.median))}</span></div>`
      ).join("");
      placeTip(tip, wrap, cx, mt + 20, W, H);
    });
    hit.addEventListener("pointerleave", () => { cursor.setAttribute("visibility", "hidden"); tip.hidden = true; });

    root.querySelector("[data-oob-table]").innerHTML = `
      <thead><tr><th>Solver</th>${scales.map((sc) => `<th class="num">s = ${esc(sc)}×</th>`).join("")}</tr></thead>
      <tbody>${solvers.map((s) => `
        <tr>
          <td>${solverLink(s, true)}</td>
          ${scales.map((sc) => {
            const vals = solvers.map((x) => bySc[sc]?.[x]?.median).filter(Number.isFinite);
            const best = Math.min(...vals);
            const c = bySc[sc]?.[s];
            const isBest = c && c.median <= best * (1 + 1e-9);
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}">${esc(fmt(c?.median))}</td>`;
          }).join("")}
        </tr>`).join("")}</tbody>`;
  }

  /* ------------------------------------------------------------ 4. Closed-loop */
  function renderClosedLoop() {
    const tks = DATA.suites.closed_loop;
    const methods = ["closed-loop-spsa", "closed-loop-analytic", "closed-loop-cmaes", "closed-loop-dcrab", "open-loop-grape"];
    const bestByTask = {};
    tks.forEach((tk) => { bestByTask[tk] = Math.min(...methods.map((m) => DATA.closed_loop[tk]?.[m]?.median).filter(Number.isFinite)); });

    const sum = methods.map((m) => {
      let wins = 0, ls = 0, cov = 0;
      const vals = [];
      tks.forEach((tk) => {
        const c = DATA.closed_loop[tk]?.[m];
        if (!c) return;
        cov++; vals.push(c.median);
        const r = Math.max(c.median, 1e-10) / Math.max(bestByTask[tk], 1e-10);
        ls += Math.log(Math.max(r, 1));
        if (Math.max(c.median, 1e-10) <= Math.max(bestByTask[tk], 1e-10) * (1 + 1e-9)) wins++;
      });
      vals.sort((a, b) => a - b);
      const med = vals.length % 2 ? vals[(vals.length - 1) / 2] : 0.5 * (vals[vals.length / 2 - 1] + vals[vals.length / 2]);
      return { m, wins, gmean: Math.exp(ls / cov), med };
    }).sort((a, b) => a.gmean - b.gmean);

    root.querySelector("[data-cl-summary]").innerHTML = `
      <thead><tr><th>#</th><th>Method</th><th>Cost</th><th class="num">Wins</th><th class="num">Geom. ratio</th><th class="num">Median true 1−F</th></tr></thead>
      <tbody>${sum.map((r, i) => `
        <tr>
          <td class="lb-cell-mono muted">${i + 1}</td>
          <td>${solverLink(r.m, true)}</td>
          <td class="lb-cell-mono muted">${esc(solverMeta(r.m).cost)}</td>
          <td class="num lb-cell-mono">${r.wins}/${tks.length}</td>
          <td class="num lb-cell-mono">${esc(fmtRatio(r.gmean))}</td>
          <td class="num lb-cell-mono">${esc(fmt(r.med))}</td>
        </tr>`).join("")}</tbody>`;

    root.querySelector("[data-cl-matrix]").innerHTML = `
      <thead><tr><th class="is-sticky">Platform / task</th>${methods.map((m) => `<th class="num">${esc(solverMeta(m).label)}</th>`).join("")}<th class="num">Gain vs. open-loop</th></tr></thead>
      <tbody>${tks.map((tk) => {
        const row = DATA.closed_loop[tk] || {};
        const ol = row["open-loop-grape"]?.median;
        const best = bestByTask[tk];
        const gain = ol ? ol / Math.max(best, 1e-12) : NaN;
        return `<tr class="${state.focusTask === tk ? "is-focus" : ""}">
          <td class="is-sticky">${taskLink(tk)}</td>
          ${methods.map((m) => {
            const c = row[m];
            const isBest = c && c.median <= best * (1 + 1e-9);
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}" title="${c ? esc(`[${fmt(c.min)}, ${fmt(c.max)}]`) : ""}">${esc(fmt(c?.median))}</td>`;
          }).join("")}
          <td class="num lb-cell-mono lb-gain-good">${Number.isFinite(gain) ? esc(fmtRatio(gain)) : "—"}</td>
        </tr>`;
      }).join("")}</tbody>`;

    const btns = root.querySelector("[data-cl-tasks]");
    btns.innerHTML = tks.map((tk) =>
      `<button type="button" class="problem-filter-btn" data-ct="${esc(tk)}" aria-pressed="${tk === state.clTask}">${esc(taskMeta(tk).label)}</button>`
    ).join("");
    btns.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ct]");
      if (!b) return;
      state.clTask = b.dataset.ct;
      [...btns.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.ct === state.clTask)));
      renderClSweep();
    });
    renderClSweep();
  }

  function renderClSweep() {
    const tk = state.clTask;
    const fracs = DATA.mismatch_fractions; // ["+0.25", "+0.50", "+0.70", "+1.00", "+1.25", "-0.70"]
    const byF = DATA.closed_loop_sweep[tk] || {};
    const methods = ["closed-loop-spsa", "closed-loop-analytic", "closed-loop-cmaes", "closed-loop-dcrab", "open-loop-grape"]
      .filter((m) => fracs.some((f) => byF[f]?.[m]));
    const vals = [];
    methods.forEach((m) => fracs.forEach((f) => { const v = byF[f]?.[m]?.median; if (Number.isFinite(v) && v > 0) vals.push(v); }));
    const minL = Math.floor(Math.log10(Math.min(...vals, 1e-5)) - 0.15);
    const maxL = Math.ceil(Math.log10(Math.max(...vals, 1e-1)) + 0.1);

    const svg = root.querySelector("[data-cl-svg]");
    const wrap = root.querySelector("[data-cl-wrap]");
    const tip = root.querySelector("[data-cl-tip]");
    svg.innerHTML = "";
    tip.hidden = true;
    const W = 840, H = 300, ml = 62, mr = 32, mt = 18, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    // Place positive mismatch cleanly on left 76%, gap, and -0.70 on right column
    const pos = fracs.filter((f) => !f.startsWith("-"));
    const neg = fracs.filter((f) => f.startsWith("-"));
    const xPos = (f) => {
      const pi = pos.indexOf(f);
      if (pi >= 0) return ml + (pi / Math.max(1, pos.length - 1)) * (pw * 0.74);
      const ni = neg.indexOf(f);
      return ml + pw * 0.88 + (neg.length > 1 ? (ni / (neg.length - 1)) * (pw * 0.1) : pw * 0.04);
    };
    const yOf = (v) => mt + ((maxL - Math.log10(Math.max(v, 10 ** minL))) / Math.max(1, maxL - minL)) * ph;

    if (neg.length) {
      el("rect", { x: ml + pw * 0.80, y: mt, width: pw * 0.20, height: ph, class: "lb-forbidden" }, svg);
      const rl = el("text", { x: ml + pw * 0.90, y: mt + 13, "text-anchor": "middle", class: "lb-reflabel" }, svg);
      rl.textContent = "reversed sign";
    }
    for (let p = minL; p <= maxL; p++) {
      const y = yOf(10 ** p);
      el("line", { x1: ml, y1: y, x2: W - mr, y2: y, class: p === minL ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x: ml - 8, y: y + 4, "text-anchor": "end", class: "lb-tick" }, svg);
      t.textContent = `10^${p}`;
    }
    fracs.forEach((f) => {
      const x = xPos(f);
      el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: f === "+0.70" ? "lb-refline" : "lb-grid" }, svg);
      const t = el("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = f;
    });
    const xl = el("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = `Hidden mismatch fraction f (${taskMeta(tk).label})`;
    const yl = el("text", { x: 16, y: mt + ph / 2, "text-anchor": "middle", transform: `rotate(-90 16 ${mt + ph / 2})`, class: "lb-axis-label" }, svg);
    yl.textContent = "True hidden 1−F (log scale)";

    methods.forEach((m, idx) => {
      const posPts = pos.map((f) => [xPos(f), byF[f]?.[m]?.median]).filter(([, v]) => Number.isFinite(v) && v > 0);
      el("polyline", { points: posPts.map(([x, v]) => `${x.toFixed(1)},${yOf(v).toFixed(1)}`).join(" "), stroke: solverColor(m, idx), class: "lb-curve", "stroke-dasharray": m === "open-loop-grape" ? "5 4" : null }, svg);
      fracs.forEach((f) => {
        const v = byF[f]?.[m]?.median;
        if (Number.isFinite(v) && v > 0) {
          el("circle", { cx: xPos(f), cy: yOf(v), r: 4.3, fill: solverColor(m, idx), stroke: "var(--bg-elev)", "stroke-width": 1.5 }, svg);
        }
      });
    });

    root.querySelector("[data-cl-legend]").innerHTML = methods.map((m, idx) =>
      `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:${solverColor(m, idx)}"></span>${esc(solverMeta(m).label)}</span></li>`
    ).join("");

    const cursor = el("line", { x1: ml, y1: mt, x2: ml, y2: mt + ph, class: "trend-cursor", visibility: "hidden" }, svg);
    const hit = el("rect", { x: ml - 10, y: mt, width: pw + 20, height: ph, fill: "transparent", style: "cursor:crosshair" }, svg);
    hit.addEventListener("pointermove", (e) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * W;
      let bf = fracs[0], bd = Infinity;
      fracs.forEach((f) => { const d = Math.abs(xPos(f) - sx); if (d < bd) { bd = d; bf = f; } });
      const cx = xPos(bf);
      cursor.setAttribute("x1", cx); cursor.setAttribute("x2", cx); cursor.setAttribute("visibility", "visible");
      const sorted = [...methods].sort((a, b) => (byF[bf]?.[a]?.median ?? Infinity) - (byF[bf]?.[b]?.median ?? Infinity));
      tip.innerHTML = `<strong>Mismatch f = ${esc(bf)}</strong>` + sorted.map((m) =>
        `<div class="tt-row"><span class="tt-dot" style="background:${solverColor(m)}"></span><span>${esc(solverMeta(m).label)}</span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmt(byF[bf]?.[m]?.median))}</span></div>`
      ).join("");
      placeTip(tip, wrap, cx, mt + 20, W, H);
    });
    hit.addEventListener("pointerleave", () => { cursor.setAttribute("visibility", "hidden"); tip.hidden = true; });

    root.querySelector("[data-cl-sweep-table]").innerHTML = `
      <thead><tr><th>Method</th>${fracs.map((f) => `<th class="num">f = ${esc(f)}</th>`).join("")}</tr></thead>
      <tbody>${methods.map((m) => `
        <tr>
          <td>${solverLink(m, true)}</td>
          ${fracs.map((f) => {
            const best = Math.min(...methods.map((x) => byF[f]?.[x]?.median).filter(Number.isFinite));
            const c = byF[f]?.[m];
            const isBest = c && c.median <= best * (1 + 1e-9);
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}">${esc(fmt(c?.median))}</td>`;
          }).join("")}
        </tr>`).join("")}</tbody>`;
  }

  /* ------------------------------------------------------------ 5. Minimal time & DNPO */
  function renderMinTime() {
    const tks = DATA.suites.mintime;
    const certs = DATA.certificates.mintime;
    root.querySelector("[data-mt-table]").innerHTML = `
      <thead><tr><th>Task</th><th class="num">Default T₀</th><th class="num">DNPO T<sub>cert</sub></th><th>Best solver</th><th class="num">Best T*</th><th class="num">T* / T<sub>cert</sub></th><th>Certificate basis</th></tr></thead>
      <tbody>${tks.map((tk) => {
        const mt = DATA.mintime[tk];
        const c = certs[tk];
        const entries = Object.entries(mt.solvers).sort((a, b) => a[1].median - b[1].median);
        const [bs, bv] = entries[0] || ["", null];
        const ratio = (bv && c && c.t_cert > 0) ? bv.median / c.t_cert : NaN;
        return `<tr class="${state.focusTask === tk ? "is-focus" : ""}">
          <td>${taskLink(tk)}</td>
          <td class="num lb-cell-mono">${esc(fmtPlain(mt.t_default, 4))}</td>
          <td class="num lb-cell-mono">${c ? `${esc(fmtPlain(c.t_cert, 4))} <span class="muted">(${(c.t_cert_ratio * 100).toFixed(0)}%)</span>` : "—"}</td>
          <td>${bs ? solverLink(bs, true) : "—"}</td>
          <td class="num lb-cell-mono lb-cell-best">${bv ? `${esc(fmtPlain(bv.median, 4))} <span class="muted">(${(bv.ratio_to_default * 100).toFixed(0)}%)</span>` : "—"}</td>
          <td class="num lb-cell-mono">${Number.isFinite(ratio) ? `${ratio.toFixed(2)}×` : "—"}</td>
          <td class="lb-assump">${c ? esc(c.assumptions) : "—"}</td>
        </tr>`;
      }).join("")}</tbody>`;

    root.querySelector("[data-mt-all]").innerHTML = `
      <thead><tr><th class="is-sticky">Task</th>${NOM_SOLVER_ORDER.map((s) => `<th class="num">${esc(solverMeta(s).label)}</th>`).join("")}</tr></thead>
      <tbody>${tks.map((tk) => {
        const slv = DATA.mintime[tk].solvers;
        const vals = NOM_SOLVER_ORDER.map((s) => slv[s]?.median).filter(Number.isFinite);
        const best = Math.min(...vals);
        return `<tr>
          <td class="is-sticky">${esc(taskMeta(tk).label)}</td>
          ${NOM_SOLVER_ORDER.map((s) => {
            const c = slv[s];
            if (!c) return `<td class="num lb-cell-na">not reached</td>`;
            const isBest = c.median <= best * (1 + 1e-9);
            return `<td class="num lb-cell-mono${isBest ? " lb-cell-best" : ""}" title="${esc(`${(c.ratio_to_default * 100).toFixed(1)}% of T₀`)}">${esc(fmtPlain(c.median, 4))}</td>`;
          }).join("")}
        </tr>`;
      }).join("")}</tbody>`;

    // Horizontal bracket SVG
    const svg = root.querySelector("[data-mt-svg]");
    const wrap = root.querySelector("[data-mt-wrap]");
    const tip = root.querySelector("[data-mt-tip]");
    svg.innerHTML = "";
    const W = 840, H = 290, ml = 210, mr = 30, mtP = 18, mb = 42;
    const pw = W - ml - mr, ph = H - mtP - mb;
    const xOf = (r) => ml + Math.min(1.02, Math.max(0, r)) * pw;
    [0, 0.25, 0.5, 0.75, 1.0].forEach((r) => {
      const x = xOf(r);
      el("line", { x1: x, y1: mtP, x2: x, y2: mtP + ph, class: r === 0 ? "lb-axis" : (r === 1 ? "lb-refline" : "lb-grid") }, svg);
      const t = el("text", { x, y: mtP + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = r === 1 ? "1.0 T₀" : r.toFixed(2);
    });
    const xl = el("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = "Duration relative to default gate time T / T₀";

    const rowH = ph / tks.length;
    tks.forEach((tk, i) => {
      const cy = mtP + (i + 0.5) * rowH;
      const lbl = el("text", { x: ml - 10, y: cy + 4, "text-anchor": "end", class: "lb-tick", style: "font-family:var(--font-sans);font-size:11.5px;fill:var(--ink)" }, svg);
      lbl.textContent = taskMeta(tk).label;
      el("line", { x1: ml, y1: cy, x2: xOf(1.0), y2: cy, stroke: "var(--line)", "stroke-width": 2 }, svg);
      const c = certs[tk];
      if (c) {
        el("rect", { x: ml, y: cy - 11, width: Math.max(2, xOf(c.t_cert_ratio) - ml), height: 22, rx: 3, class: "lb-forbidden" }, svg);
        el("line", { x1: xOf(c.t_cert_ratio), y1: cy - 13, x2: xOf(c.t_cert_ratio), y2: cy + 13, stroke: "var(--fam-limits)", "stroke-width": 2.4 }, svg);
      }
      const slv = DATA.mintime[tk].solvers;
      NOM_SOLVER_ORDER.forEach((s, si) => {
        const entry = slv[s];
        if (!entry) return;
        const cx = xOf(entry.ratio_to_default);
        const dot = el("circle", { cx, cy: cy + ((si % 3) - 1) * 4, r: 5, fill: solverColor(s, si), stroke: "var(--bg-elev)", "stroke-width": 1.4, style: "cursor:pointer" }, svg);
        dot.addEventListener("pointerenter", () => {
          tip.innerHTML = `<strong>${esc(taskMeta(tk).label)}</strong>` +
            `<div class="tt-row"><span class="tt-dot" style="background:${solverColor(s, si)}"></span><span>${esc(solverMeta(s).label)}</span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmtPlain(entry.median, 4))} (${(entry.ratio_to_default * 100).toFixed(1)}% T₀)</span></div>` +
            (c ? `<div class="tt-row"><span class="tt-dot" style="background:var(--fam-limits)"></span><span>DNPO T<sub>cert</sub></span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmtPlain(c.t_cert, 4))} (${(c.t_cert_ratio * 100).toFixed(1)}% T₀)</span></div>` : "");
          placeTip(tip, wrap, cx, cy, W, H);
        });
        dot.addEventListener("pointerleave", () => { tip.hidden = true; });
      });
    });

    root.querySelector("[data-mt-legend]").innerHTML =
      `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:var(--fam-limits);border-radius:2px"></span>DNPO forbidden zone [0, T<sub>cert</sub>]</span></li>` +
      NOM_SOLVER_ORDER.map((s, i) => `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:${solverColor(s, i)}"></span>${esc(solverMeta(s).label)}</span></li>`).join("");

    // Reachability envelopes
    const envKeys = Object.keys(DATA.certificates.envelopes);
    const eBtns = root.querySelector("[data-env-btns]");
    eBtns.innerHTML = envKeys.map((k) =>
      `<button type="button" class="problem-filter-btn" data-ek="${esc(k)}" aria-pressed="${k === state.envKey}">${esc(DATA.certificates.envelopes[k].title)}</button>`
    ).join("");
    eBtns.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ek]");
      if (!b) return;
      state.envKey = b.dataset.ek;
      [...eBtns.querySelectorAll("button")].forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.ek === state.envKey)));
      renderEnvelope();
    });
    renderEnvelope();
  }

  function renderEnvelope() {
    const ev = DATA.certificates.envelopes[state.envKey];
    const svg = root.querySelector("[data-env-svg]");
    const wrap = root.querySelector("[data-env-wrap]");
    const tip = root.querySelector("[data-env-tip]");
    svg.innerHTML = "";
    tip.hidden = true;
    const W = 840, H = 310, ml = 56, mr = 28, mt = 18, mb = 44;
    const pw = W - ml - mr, ph = H - mt - mb;
    const ts = ev.cert.map((p) => p.t);
    const tMin = Math.min(...ts), tMax = Math.max(...ts);
    const xOf = (t) => ml + ((t - tMin) / Math.max(1e-9, tMax - tMin)) * pw;
    const yOf = (phi) => mt + (1 - Math.max(0, Math.min(1, phi))) * ph;

    [0, 0.25, 0.5, 0.75, 1.0].forEach((f) => {
      const y = yOf(f);
      el("line", { x1: ml, y1: y, x2: W - mr, y2: y, class: f === 0 ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x: ml - 8, y: y + 4, "text-anchor": "end", class: "lb-tick" }, svg);
      t.textContent = f.toFixed(2);
    });
    const nTicks = 5;
    for (let i = 0; i <= nTicks; i++) {
      const tv = tMin + (i / nTicks) * (tMax - tMin);
      const x = xOf(tv);
      el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: i === 0 ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = fmtPlain(tv, 3);
    }

    // Shaded infeasible region above Phi_cert(T)
    const polyPts = [
      `${xOf(ev.cert[0].t).toFixed(1)},${yOf(1).toFixed(1)}`,
      ...ev.cert.map((p) => `${xOf(p.t).toFixed(1)},${yOf(p.phi).toFixed(1)}`),
      `${xOf(ev.cert[ev.cert.length - 1].t).toFixed(1)},${yOf(1).toFixed(1)}`,
    ].join(" ");
    el("polygon", { points: polyPts, class: "lb-forbidden" }, svg);
    el("polyline", { points: ev.cert.map((p) => `${xOf(p.t).toFixed(1)},${yOf(p.phi).toFixed(1)}`).join(" "), stroke: "var(--fam-limits)", class: "lb-curve", "stroke-width": 2.8 }, svg);

    (ev.ref_lines || []).forEach((rl) => {
      if (rl.x >= tMin && rl.x <= tMax) {
        const x = xOf(rl.x);
        el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: "lb-refline" }, svg);
        const t = el("text", { x: x + 4, y: mt + ph - 6, class: "lb-reflabel" }, svg);
        t.textContent = rl.label;
      }
    });

    const solvers = Object.keys(ev.solvers);
    solvers.forEach((s, idx) => {
      const pts = ev.solvers[s];
      el("polyline", { points: pts.map((p) => `${xOf(p.t).toFixed(1)},${yOf(p.phi).toFixed(1)}`).join(" "), stroke: solverColor(s, idx), class: "lb-curve" }, svg);
      pts.forEach((p) => el("circle", { cx: xOf(p.t), cy: yOf(p.phi), r: 3.4, fill: solverColor(s, idx) }, svg));
    });

    const xl = el("text", { x: ml + pw / 2, y: H - 6, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = ev.xlabel || "Duration T";
    const yl = el("text", { x: 15, y: mt + ph / 2, "text-anchor": "middle", transform: `rotate(-90 15 ${mt + ph / 2})`, class: "lb-axis-label" }, svg);
    yl.textContent = "Fidelity Φ(T)";

    root.querySelector("[data-env-legend]").innerHTML =
      `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:var(--fam-limits)"></span>DNPO upper bound Φ<sub>cert</sub>(T)</span></li>` +
      solvers.map((s, idx) => `<li><span class="lb-legend-btn" style="cursor:default"><span class="lb-swatch" style="background:${solverColor(s, idx)}"></span>${esc(solverMeta(s).label)}</span></li>`).join("");

    const cursor = el("line", { x1: ml, y1: mt, x2: ml, y2: mt + ph, class: "trend-cursor", visibility: "hidden" }, svg);
    const hit = el("rect", { x: ml - 8, y: mt, width: pw + 16, height: ph, fill: "transparent", style: "cursor:crosshair" }, svg);
    hit.addEventListener("pointermove", (e) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * W;
      let best = ev.cert[0], bd = Infinity;
      ev.cert.forEach((p) => { const d = Math.abs(xOf(p.t) - sx); if (d < bd) { bd = d; best = p; } });
      const cx = xOf(best.t);
      cursor.setAttribute("x1", cx); cursor.setAttribute("x2", cx); cursor.setAttribute("visibility", "visible");
      const sRows = solvers.map((s) => {
        const match = ev.solvers[s].reduce((a, b) => Math.abs(b.t - best.t) < Math.abs(a.t - best.t) ? b : a, ev.solvers[s][0]);
        return { s, phi: match && Math.abs(match.t - best.t) < 1e-6 * Math.max(1, tMax) ? match.phi : NaN };
      }).filter((x) => Number.isFinite(x.phi)).sort((a, b) => b.phi - a.phi);
      tip.innerHTML = `<strong>T = ${esc(fmtPlain(best.t, 4))}</strong>` +
        `<div class="tt-row"><span class="tt-dot" style="background:var(--fam-limits)"></span><span>Φ<sub>cert</sub> (upper)</span><span style="margin-left:auto;font-family:var(--font-mono)">${best.phi.toFixed(4)}</span></div>` +
        sRows.map(({ s, phi }) => `<div class="tt-row"><span class="tt-dot" style="background:${solverColor(s)}"></span><span>${esc(solverMeta(s).label)}</span><span style="margin-left:auto;font-family:var(--font-mono)">${phi.toFixed(4)}</span></div>`).join("");
      placeTip(tip, wrap, cx, mt + 20, W, H);
    });
    hit.addEventListener("pointerleave", () => { cursor.setAttribute("visibility", "hidden"); tip.hidden = true; });
    root.querySelector("[data-env-note]").textContent = `Any point strictly inside the shaded region above Φ_cert(T) is provably unreachable under the benchmark Hamiltonian and control bounds.`;
  }

  /* ------------------------------------------------------------ 6. Open-system */
  function renderOpenSystem() {
    const tks = DATA.suites.open_system;
    root.querySelector("[data-open-table]").innerHTML = `
      <thead><tr><th>Task</th><th class="num">GRAPE (closed)</th><th class="num">GRAPE-open (Lindblad)</th><th class="num">GRAPE / GRAPE-open</th><th>Winner</th></tr></thead>
      <tbody>${tks.map((tk) => {
        const row = DATA.open_system[tk] || {};
        const g = row.grape?.median, go = row["grape-open"]?.median;
        const ratio = (Number.isFinite(g) && Number.isFinite(go)) ? g / Math.max(go, 1e-12) : NaN;
        const win = (Number.isFinite(go) && (!Number.isFinite(g) || go <= g)) ? "grape-open" : "grape";
        return `<tr class="${state.focusTask === tk ? "is-focus" : ""}">
          <td>${taskLink(tk)}</td>
          <td class="num lb-cell-mono${win === "grape" ? " lb-cell-best" : ""}">${esc(fmt(g))}</td>
          <td class="num lb-cell-mono${win === "grape-open" ? " lb-cell-best" : ""}">${esc(fmt(go))}</td>
          <td class="num lb-cell-mono ${ratio >= 1 ? "lb-gain-good" : "lb-gain-bad"}">${Number.isFinite(ratio) ? esc(fmtRatio(ratio)) : "—"}</td>
          <td>${solverLink(win, true)}</td>
        </tr>`;
      }).join("")}</tbody>`;

    const svg = root.querySelector("[data-open-svg]");
    const wrap = root.querySelector("[data-open-wrap]");
    const tip = root.querySelector("[data-open-tip]");
    svg.innerHTML = "";
    const vals = [];
    tks.forEach((tk) => ["grape", "grape-open"].forEach((s) => { const v = DATA.open_system[tk]?.[s]?.median; if (Number.isFinite(v) && v > 0) vals.push(v); }));
    const minL = Math.floor(Math.log10(Math.min(...vals, 1e-5)) - 0.1);
    const maxL = Math.ceil(Math.log10(Math.max(...vals, 0.5)) + 0.05);
    const W = 840, H = 340, ml = 215, mr = 72, mt = 18, mb = 40;
    const pw = W - ml - mr, ph = H - mt - mb;
    const xOf = (v) => ml + ((Math.log10(Math.max(v, 10 ** minL)) - minL) / Math.max(1, maxL - minL)) * pw;

    for (let p = minL; p <= maxL; p++) {
      const x = xOf(10 ** p);
      el("line", { x1: x, y1: mt, x2: x, y2: mt + ph, class: p === minL ? "lb-axis" : "lb-grid" }, svg);
      const t = el("text", { x, y: mt + ph + 18, "text-anchor": "middle", class: "lb-tick" }, svg);
      t.textContent = `10^${p}`;
    }
    const xl = el("text", { x: ml + pw / 2, y: H - 5, "text-anchor": "middle", class: "lb-axis-label" }, svg);
    xl.textContent = "Lindblad channel infidelity 1−F (log scale, lower is better)";

    const rowH = ph / tks.length;
    tks.forEach((tk, i) => {
      const cy = mt + (i + 0.5) * rowH;
      const g = DATA.open_system[tk]?.grape?.median;
      const go = DATA.open_system[tk]?.["grape-open"]?.median;
      const lbl = el("text", { x: ml - 10, y: cy + 4, "text-anchor": "end", class: "lb-tick", style: "font-family:var(--font-sans);font-size:11.5px;fill:var(--ink)" }, svg);
      lbl.textContent = taskMeta(tk).label;
      if (Number.isFinite(g) && Number.isFinite(go)) {
        const xg = xOf(g), xgo = xOf(go);
        el("line", { x1: Math.min(xg, xgo), y1: cy, x2: Math.max(xg, xgo), y2: cy, stroke: go <= g ? "var(--st-live)" : "var(--st-building)", "stroke-width": 2.4, opacity: 0.7 }, svg);
        el("circle", { cx: xg, cy, r: 5, fill: solverColor("grape"), stroke: "var(--bg-elev)", "stroke-width": 1.3 }, svg);
        el("circle", { cx: xgo, cy, r: 5.5, fill: solverColor("grape-open"), stroke: "var(--bg-elev)", "stroke-width": 1.3 }, svg);
        const rt = el("text", { x: W - mr + 8, y: cy + 4, class: "lb-tick", style: `fill:${go <= g ? "var(--st-live)" : "var(--st-building)"};font-weight:600` }, svg);
        rt.textContent = fmtRatio(g / Math.max(go, 1e-12));
        const band = el("rect", { x: ml, y: cy - rowH * 0.45, width: pw, height: rowH * 0.9, fill: "transparent", style: "cursor:pointer" }, svg);
        band.addEventListener("pointerenter", () => {
          tip.innerHTML = `<strong>${esc(taskMeta(tk).label)}</strong>` +
            `<div class="tt-row"><span class="tt-dot" style="background:${solverColor("grape")}"></span><span>GRAPE</span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmt(g))}</span></div>` +
            `<div class="tt-row"><span class="tt-dot" style="background:${solverColor("grape-open")}"></span><span>GRAPE-open</span><span style="margin-left:auto;font-family:var(--font-mono)">${esc(fmt(go))}</span></div>`;
          placeTip(tip, wrap, Math.max(xg, xgo), cy, W, H);
        });
        band.addEventListener("pointerleave", () => { tip.hidden = true; });
      }
    });
  }

  selectTrack(state.track, false);
})();
