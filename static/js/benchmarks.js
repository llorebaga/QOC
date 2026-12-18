/* QOC — unified benchmarks view: ARIA tabs, semantic-sort methods table, architecture cards/table toggle,
   task filter, and hardened Mittelmann-style scoreboard + Dolan-More performance profile when suites are populated. */
(function () {
  "use strict";

  const root = document.querySelector("[data-bench]");
  const tabBar = document.querySelector("[data-bench-tabs]");
  if (!root || !tabBar) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  const hasOwn = (obj, k) => Boolean(obj && Object.prototype.hasOwnProperty.call(obj, k));
  const baseUrl = (root.dataset.baseUrl || "/").replace(/\/?$/, "/");
  const safeBase = esc(baseUrl);

  const tabs = [...tabBar.querySelectorAll("[data-bench-tab]")];
  const panels = [...root.querySelectorAll("[data-bench-panel]")];
  const validTabs = new Set(tabs.map((t) => t.dataset.benchTab));

  function showTab(id, updateHash, focusTab) {
    if (!validTabs.has(id)) return;
    tabs.forEach((t) => {
      const active = t.dataset.benchTab === id;
      t.setAttribute("aria-selected", String(active));
      t.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.dataset.benchPanel !== id; });
    if (updateHash) {
      const qs = id === "models" ? location.search : "";
      if (location.hash !== `#${id}` || location.search !== qs) {
        history.replaceState(null, "", `${location.pathname}${qs}#${id}`);
      }
    }
    if (id === "models") {
      document.dispatchEvent(new CustomEvent("qoc:bench-models-shown"));
    }
  }

  tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.benchTab, true, false)));
  tabBar.addEventListener("keydown", (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      showTab(tabs[next].dataset.benchTab, true, true);
    }
  });

  // Jump from Architecture card/table -> Models tab filtered strictly to that architecture
  root.querySelectorAll("[data-jump-arch]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const arch = link.dataset.jumpArch;
      showTab("models", true, false);
      // Clear any previous regime or search query so jumping never yields a false 0-model screen
      const qInput = root.querySelector('[data-hams] input[name="q"]');
      const regSel = root.querySelector('[data-hams] select[name="regime"]');
      if (qInput) qInput.value = "";
      if (regSel) regSel.value = "";
      const btn = root.querySelector(`button[data-arch="${CSS.escape(arch)}"]`);
      if (btn) btn.click();
      const tArchSel = root.querySelector("[data-task-arch]");
      if (tArchSel && [...tArchSel.options].some((o) => o.value === arch)) {
        tArchSel.value = arch;
        tArchSel.dispatchEvent(new Event("change"));
      }
      const target = document.getElementById("models");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Architecture Cards | Compare table toggle
  const archBtns = [...root.querySelectorAll("[data-arch-view]")];
  const archCards = root.querySelector("[data-arch-cards]");
  const archTable = root.querySelector("[data-arch-table]");
  if (archBtns.length && archCards && archTable) {
    archBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.archView;
        archBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        archCards.hidden = mode !== "cards";
        archTable.hidden = mode !== "table";
      });
    });
  }

  function applyHash(scrollToBaseline) {
    const h = location.hash.replace(/^#/, "");
    const params = new URLSearchParams(location.search);
    if (validTabs.has(h)) {
      showTab(h, false, false);
    } else if (h === "baselines" && validTabs.has("models")) {
      showTab("models", false, false);
      if (scrollToBaseline) {
        const el = document.getElementById("baselines");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if ((params.get("arch") || params.get("regime") || params.get("q")) && validTabs.has("models")) {
      showTab("models", false, false);
    } else if (!h && tabs.length) {
      showTab(tabs[0].dataset.benchTab, false, false);
    }
  }
  applyHash(false);
  window.addEventListener("hashchange", () => applyHash(true));

  /* ------------------------------------------------------------ methods table filter & semantic sort */
  const famSel = root.querySelector("[data-method-family]");
  const mTable = root.querySelector("[data-methods-table]");
  const mStatus = root.querySelector("[data-methods-status]");
  const OPEN_RANK = { yes: 3, partial: 2, no: 1 };
  const OPT_RANK = {
    "certified (truncated)": 6, "certified global": 6,
    "exact / variational": 5, "constructive": 4,
    "local": 3, "order-by-order": 2, "perturbative": 1, "heuristic": 0,
  };
  const DERIV_RANK = {
    "exact sparse 2nd": 6, "1st / quasi- & hessian": 5, "ad (1st / 2nd)": 4,
    "1st / 2nd-order": 4, "first-order": 3, "sdp / homotopy": 2,
    "none (or ad)": 1, "none": 0, "none (model-free)": 0,
  };

  if (mTable) {
    const tbody = mTable.querySelector("tbody");
    const rows = [...tbody.querySelectorAll("tr")];
    let sortKey = "";
    let sortDir = 1;

    function filterMethods() {
      const fam = famSel ? famSel.value : "";
      let shown = 0;
      for (const r of rows) {
        const hide = Boolean(fam && r.dataset.family !== fam);
        r.hidden = hide;
        if (!hide) shown++;
      }
      if (mStatus) {
        mStatus.textContent = fam
          ? `${shown} ${fam.toLowerCase()} ${shown === 1 ? "method" : "methods"}`
          : `${shown} ${shown === 1 ? "method" : "methods"}`;
      }
    }

    if (famSel) famSel.addEventListener("change", filterMethods);

    mTable.querySelectorAll("button[data-msort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.msort;
        const defaultDesc = key === "open" || key === "optimality" || key === "derivatives";
        sortDir = sortKey === key ? -sortDir : (defaultDesc ? -1 : 1);
        sortKey = key;
        const sorted = [...rows].sort((a, b) => {
          const av = (a.dataset[key] || "").toLowerCase();
          const bv = (b.dataset[key] || "").toLowerCase();
          let cmp = 0;
          if (key === "open") cmp = (OPEN_RANK[av] ?? 0) - (OPEN_RANK[bv] ?? 0);
          else if (key === "optimality") cmp = (OPT_RANK[av] ?? -1) - (OPT_RANK[bv] ?? -1);
          else if (key === "derivatives") cmp = (DERIV_RANK[av] ?? -1) - (DERIV_RANK[bv] ?? -1);
          else cmp = av.localeCompare(bv);
          if (cmp !== 0) return cmp * sortDir;
          return (a.dataset.name || "").localeCompare(b.dataset.name || "");
        });
        sorted.forEach((r) => tbody.appendChild(r));
        mTable.querySelectorAll("th").forEach((th) => th.removeAttribute("aria-sort"));
        btn.closest("th").setAttribute("aria-sort", sortDir === 1 ? "ascending" : "descending");
      });
    });
  }

  /* ------------------------------------------------------------ baseline tasks filter */
  const tArch = root.querySelector("[data-task-arch]");
  const tTable = root.querySelector("[data-tasks-table]");
  const tStatus = root.querySelector("[data-tasks-status]");
  if (tArch && tTable) {
    const rows = [...tTable.querySelectorAll("tbody tr")];
    tArch.addEventListener("change", () => {
      const v = tArch.value;
      let shown = 0;
      for (const r of rows) {
        const hide = Boolean(v && r.dataset.arch !== v);
        r.hidden = hide;
        if (!hide) shown++;
      }
      if (tStatus) tStatus.textContent = `${shown} ${shown === 1 ? "task" : "tasks"}`;
    });
  }

  /* ------------------------------------------------------------ Mittelmann-style ranking (when suites populated) */
  const dataEl = document.getElementById("bench-suites-data");
  const suiteBar = root.querySelector("[data-suite-bar]");
  const suiteView = root.querySelector("[data-suite-view]");
  if (!dataEl || !suiteBar || !suiteView) return;

  let suites = [];
  try { suites = JSON.parse(dataEl.textContent || "[]"); } catch (e) { suites = []; }
  if (!Array.isArray(suites) || !suites.length) return;

  const cmpNum = (a, b) => (a === b ? 0 : a < b ? -1 : 1);
  const sameSgm = (a, b) =>
    a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-15));

  function fmtMetric(v) {
    if (typeof v !== "number" || !Number.isFinite(v)) return "—";
    if (v === 0) return "0.00";
    if (Math.abs(v) < 0.01) return v.toExponential(1);
    if (Math.abs(v) < 100) return v.toFixed(2);
    return v.toFixed(1);
  }

  function isSolved(rec, targetInfid, metric) {
    if (!rec || rec.solved === false || rec.status !== "ok") return false;
    if (typeof rec.value !== "number" || !Number.isFinite(rec.value) || rec.value < 0) return false;
    const infid = typeof rec.infidelity === "number" && Number.isFinite(rec.infidelity)
      ? rec.infidelity
      : (metric === "infidelity" ? rec.value : null);
    if (targetInfid != null && infid != null && infid > targetInfid) return false;
    return true;
  }

  function effectiveStatus(rec, targetInfid, metric) {
    if (!rec || rec.solved === false) {
      if (rec && (rec.status === "timeout" || rec.status === "inaccurate" || rec.status === "oom")) return rec.status;
      return "fail";
    }
    if (rec.status === "ok") {
      if (typeof rec.value !== "number" || !Number.isFinite(rec.value) || rec.value < 0) return "fail";
      const infid = typeof rec.infidelity === "number" && Number.isFinite(rec.infidelity)
        ? rec.infidelity
        : (metric === "infidelity" ? rec.value : null);
      if (targetInfid != null && infid != null && infid > targetInfid) {
        return "inaccurate";
      }
      return "ok";
    }
    if (rec.status === "timeout" || rec.status === "inaccurate" || rec.status === "oom") return rec.status;
    return "fail";
  }

  function shiftedGeoMean(values, shift) {
    if (!values.length) return Infinity;
    const s = Math.max(1e-15, shift);
    let sum = 0;
    for (const v of values) {
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0) return Infinity;
      sum += Math.log1p(v / s);
    }
    const res = s * Math.expm1(sum / values.length);
    return Number.isFinite(res) ? Math.max(0, res) : Infinity;
  }

  function relRatio(val, best) {
    if (!Number.isFinite(best) || !Number.isFinite(val)) return Infinity;
    if (best > 0) return val / best;
    return val === 0 ? 1 : Infinity;
  }

  function renderProfileSvg(summary, instances, scores, bestByInst, targetInfid, metric) {
    if (!summary.length || !instances.length) return "";
    const maxTau = 100;
    const W = 560, H = 236, pad = { l: 44, r: 18, t: 14, b: 44 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const xOf = (tau) => pad.l + (Math.log10(Math.min(maxTau, Math.max(1, tau))) / Math.log10(maxTau)) * iw;
    const yOf = (frac) => pad.t + (1 - Math.max(0, Math.min(1, frac))) * ih;

    const gridY = [0, 0.25, 0.5, 0.75, 1].map((f) =>
      `<line x1="${pad.l}" y1="${yOf(f).toFixed(1)}" x2="${W - pad.r}" y2="${yOf(f).toFixed(1)}" stroke="var(--line)" stroke-dasharray="${f === 0 ? "" : "2 3"}"/>` +
      `<text x="${pad.l - 6}" y="${(yOf(f) + 3.5).toFixed(1)}" text-anchor="end" fill="var(--ink-3)" font-size="10">${Math.round(f * 100)}%</text>`
    ).join("");
    const tickY = pad.t + ih + 15;
    const gridX = [1, 2, 5, 10, 20, 50, 100].map((t) =>
      `<line x1="${xOf(t).toFixed(1)}" y1="${pad.t}" x2="${xOf(t).toFixed(1)}" y2="${pad.t + ih}" stroke="var(--line)" stroke-dasharray="${t === 1 ? "" : "2 3"}"/>` +
      `<text x="${xOf(t).toFixed(1)}" y="${tickY.toFixed(1)}" text-anchor="middle" fill="var(--ink-3)" font-size="10">${t}×</text>`
    ).join("");

    const shown = summary.slice(0, 6);
    let anyClipped = false;
    const curvePaths = shown.map((s, si) => {
      const ratios = [];
      for (const inst of instances) {
        const rec = hasOwn(scores, s.id) && hasOwn(scores[s.id], inst.id) ? scores[s.id][inst.id] : null;
        if (isSolved(rec, targetInfid, metric)) {
          const r = relRatio(rec.value, bestByInst[inst.id]);
          if (Number.isFinite(r) && r <= maxTau) ratios.push(Math.max(1, r));
          else if (r > maxTau) anyClipped = true;
        }
      }
      ratios.sort((a, b) => a - b);
      const pts = [];
      let count = 0;
      let idx = 0;
      while (idx < ratios.length && ratios[idx] <= 1.0001) { count++; idx++; }
      pts.push([1, count / instances.length]);
      for (; idx < ratios.length; idx++) {
        const tau = ratios[idx];
        pts.push([tau, count / instances.length]);
        count++;
        pts.push([tau, count / instances.length]);
      }
      pts.push([maxTau, count / instances.length]);
      const d = pts.map(([t, f], k) => `${k === 0 ? "M" : "L"}${xOf(t).toFixed(1)},${yOf(f).toFixed(1)}`).join(" ");
      return `<path d="${d}" fill="none" stroke="var(--series-${(si % 6) + 1})" stroke-width="2.2" stroke-linejoin="round"/>`;
    });
    // Paint in reverse order so rank #1 draws cleanly on top of ties
    const curves = curvePaths.reverse().join("");

    const legend = shown.map((s, si) =>
      `<span class="bench-prof-item"><i style="background:var(--series-${(si % 6) + 1})"></i>${esc(s.label || s.id)}</span>`
    ).join("");

    const scopeNotes = [metric === "runtime_s" ? "Fraction solved within factor τ of fastest" : "Fraction solved within factor τ of best"];
    if (summary.length > 6) scopeNotes.push(`top 6 of ${summary.length} solvers`);
    if (anyClipped) scopeNotes.push(`plotted to τ ≤ ${maxTau}×`);

    return `<div class="bench-profile card">` +
      `<div class="bench-prof-head"><h3>Performance profile (Dolan–Moré)</h3><span class="muted">${scopeNotes.join(" · ")}</span></div>` +
      `<div class="bench-prof-legend">${legend}</div>` +
      `<svg viewBox="0 0 ${W} ${H}" class="bench-prof-svg" role="group" aria-label="Dolan-More performance profile">${gridY}${gridX}${curves}` +
      `<text x="${(pad.l + iw / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="var(--ink-3)" font-size="10">Performance ratio τ (log scale)</text></svg></div>`;
  }

  function renderSuite(suite, sortCol = "rank", sortDir = 1, focusSortCol = null) {
    const metric = suite.metric || "runtime_s";
    const rawShift = Number(suite.shift);
    const shift = Number.isFinite(rawShift) && rawShift > 0 ? rawShift : (metric === "infidelity" ? 1e-6 : 1.0);
    const rawTimeout = Number(suite.timeout);
    const timeout = Number.isFinite(rawTimeout) && rawTimeout > 0 ? rawTimeout : 600;
    const penaltyFactor = Number.isFinite(Number(suite.penalty_factor)) && Number(suite.penalty_factor) >= 1 ? Number(suite.penalty_factor) : 1.0;
    const fastestTol = Number.isFinite(Number(suite.fastest_tol)) && Number(suite.fastest_tol) >= 1 ? Number(suite.fastest_tol) : 1.05;
    const targetInfid = suite.target_infidelity != null && Number.isFinite(Number(suite.target_infidelity)) ? Number(suite.target_infidelity) : null;
    const solvers = Array.isArray(suite.solvers) ? suite.solvers : [];
    const instances = Array.isArray(suite.instances) ? suite.instances : [];
    const scores = suite.scores && typeof suite.scores === "object" ? suite.scores : {};

    const bestByInst = {};
    let maxSolvedVal = 0;
    for (const inst of instances) {
      let best = Infinity;
      for (const s of solvers) {
        const rec = hasOwn(scores, s.id) && hasOwn(scores[s.id], inst.id) ? scores[s.id][inst.id] : null;
        if (isSolved(rec, targetInfid, metric)) {
          if (rec.value < best) best = rec.value;
          if (rec.value > maxSolvedVal) maxSolvedVal = rec.value;
        }
      }
      bestByInst[inst.id] = best;
    }

    const rawPenaltyVal = Number(suite.penalty_value);
    let penalty;
    if (Number.isFinite(rawPenaltyVal) && rawPenaltyVal > 0) {
      penalty = Math.max(rawPenaltyVal, maxSolvedVal * 1.05);
    } else if (metric === "infidelity") {
      penalty = Math.min(1.0, Math.max(1e-1, maxSolvedVal * penaltyFactor, maxSolvedVal * 1.05));
    } else if (metric === "evals") {
      penalty = Math.max(maxSolvedVal * Math.max(penaltyFactor, 1.05), 1);
    } else {
      penalty = Math.max(timeout * penaltyFactor, maxSolvedVal * 1.05);
    }

    const summary = solvers.map((s) => {
      let solved = 0, fastest = 0, inaccurate = 0;
      const allVals = [];
      const solvedVals = [];
      for (const inst of instances) {
        const rec = hasOwn(scores, s.id) && hasOwn(scores[s.id], inst.id) ? scores[s.id][inst.id] : null;
        const st = effectiveStatus(rec, targetInfid, metric);
        if (st === "ok") {
          solved++;
          allVals.push(rec.value);
          solvedVals.push(rec.value);
          if (relRatio(rec.value, bestByInst[inst.id]) <= fastestTol) fastest++;
        } else {
          if (st === "inaccurate") inaccurate++;
          allVals.push(penalty);
        }
      }
      const sgm = shiftedGeoMean(allVals, shift);
      const sgmSolved = solvedVals.length ? shiftedGeoMean(solvedVals, shift) : Infinity;
      return { ...s, label: s.label || s.id || "Solver", solved, total: instances.length, fastest, inaccurate, sgm, sgmSolved };
    });

    // Assign Mittelmann competition ranks (1, 1, 3 on ties), safe for Infinity / empty instances
    const byRank = [...summary].sort((a, b) => (b.solved - a.solved) || cmpNum(a.sgm, b.sgm) || a.label.localeCompare(b.label));
    byRank.forEach((s, i) => {
      if (i > 0 && s.solved === byRank[i - 1].solved && sameSgm(s.sgm, byRank[i - 1].sgm)) {
        s.rank = byRank[i - 1].rank;
      } else {
        s.rank = i + 1;
      }
    });

    const solvedSgms = byRank.filter((s) => s.solved > 0 && Number.isFinite(s.sgm)).map((s) => s.sgm);
    const bestSgm = solvedSgms.length ? Math.min(...solvedSgms) : Infinity;
    byRank.forEach((s) => {
      if (s.solved === 0 || !Number.isFinite(bestSgm)) s.ratio = Infinity;
      else if (bestSgm > 0) s.ratio = s.sgm / bestSgm;
      else s.ratio = s.sgm === 0 ? 1 : Infinity;
    });

    const ordered = [...byRank].sort((a, b) => {
      let c = 0;
      if (sortCol === "solved") c = cmpNum(a.solved, b.solved);
      else if (sortCol === "fastest") c = cmpNum(a.fastest, b.fastest);
      else if (sortCol === "sgm") c = cmpNum(a.sgm, b.sgm);
      else if (sortCol === "name") c = a.label.localeCompare(b.label);
      else c = cmpNum(a.rank, b.rank) || cmpNum(a.sgm, b.sgm);
      return c !== 0 ? c * sortDir : a.label.localeCompare(b.label);
    });

    const unit = suite.unit !== undefined && suite.unit !== null
      ? String(suite.unit)
      : (metric === "evals" ? "evals" : metric === "infidelity" ? "" : "s");
    const fmtTol = (x) => x.toExponential().replace(/\.0+(e)/, "$1");
    const metaParts = [];
    if (suite.date) metaParts.push(`Run ${esc(suite.date)}`);
    if (suite.hardware) metaParts.push(esc(suite.hardware));
    if (suite.seeds) metaParts.push(`${esc(suite.seeds)} seeds (median)`);
    if (targetInfid != null) metaParts.push(`target 1−F ≤ ${fmtTol(targetInfid)}`);
    if (metric === "runtime_s" || (Number.isFinite(rawTimeout) && rawTimeout > 0)) {
      metaParts.push(`timeout ${esc(timeout)}s`);
    }
    metaParts.push(`shift ${fmtMetric(shift)}`);
    if (typeof suite.repo_url === "string" && /^https:\/\//.test(suite.repo_url)) {
      const cleanRepo = suite.repo_url.replace(/\/+$/, "");
      const sha = typeof suite.repo_commit === "string" && /^[0-9a-fA-F]{7,40}$/.test(suite.repo_commit) ? suite.repo_commit : "";
      const href = sha ? `${cleanRepo}/tree/${sha}` : cleanRepo;
      const lbl = sha ? `log @ ${sha.slice(0, 7)}` : "source log";
      metaParts.push(`<a href="${esc(href)}" rel="noopener">${esc(lbl)}</a>`);
    }

    let html = `<div class="bench-head"><div><h2>${esc(suite.title || "Benchmark suite")}</h2>` +
      `<p class="bench-meta-line bench-mono">${metaParts.join(" · ")}</p>` +
      (suite.note ? `<p class="muted">${esc(suite.note)}</p>` : "") +
      `</div></div>`;

    const thBtn = (col, label, cls = "") => {
      const aria = sortCol === col ? ` aria-sort="${sortDir === 1 ? "ascending" : "descending"}"` : "";
      return `<th scope="col"${cls ? ` class="${cls}"` : ""}${aria}><button type="button" data-rsort="${col}">${label}</button></th>`;
    };
    const sgmHead = unit ? `Shifted geom. mean (${esc(unit)})` : "Shifted geom. mean";
    const bestColHead = metric === "runtime_s" ? "Fastest" : "Best";

    html += `<div class="trends-table-wrap bench-table-wrap"><table class="trends-table bench-table"><thead><tr>` +
      thBtn("rank", "#") + thBtn("name", "Method") + `<th scope="col">Package</th>` +
      thBtn("solved", "Solved", "num") + thBtn("fastest", bestColHead, "num") +
      thBtn("sgm", sgmHead, "num") +
      `<th scope="col" class="num">Scaled ratio</th></tr></thead><tbody>`;

    for (const s of ordered) {
      const nameHtml = s.topic
        ? `<a class="trends-tlink" href="${safeBase}topics/${encodeURIComponent(s.topic)}/">${esc(s.label)}</a>`
        : `<strong>${esc(s.label)}</strong>`;
      const pkgText = s.package ? `${esc(s.package)}${s.version ? ` <span class="muted">${esc(s.version)}</span>` : ""}` : "—";
      const pkgHtml = s.package_id
        ? `<a href="${safeBase}resources/#sw-${encodeURIComponent(String(s.package_id).replace(/^sw-/, ""))}">${pkgText}</a>`
        : pkgText;
      const ratioStr = Number.isFinite(s.ratio) ? `${s.ratio.toFixed(2)}×` : "—";
      const barPct = Number.isFinite(s.ratio) ? Math.min(100, Math.max(8, (Math.log10(Math.max(1, s.ratio)) / 1.5) * 92 + 8)) : 0;
      const barCls = !Number.isFinite(s.ratio) ? "" : s.ratio <= 1.05 ? "bench-bar-best" : s.ratio <= 2 ? "bench-bar-good" : "bench-bar-slow";
      const solvedTip = s.inaccurate > 0 ? ` title="${s.inaccurate} above target infidelity"` : "";
      const sgmTip = Number.isFinite(s.sgmSolved) && s.solved < s.total
        ? ` title="Solved-only SGM: ${fmtMetric(s.sgmSolved)}${unit ? ` ${esc(unit)}` : ""}"`
        : "";
      html += `<tr><td class="bench-mono">${s.rank}</td>` +
        `<td>${nameHtml}${s.config ? `<span class="bench-sub">${esc(s.config)}</span>` : ""}</td>` +
        `<td>${pkgHtml}</td>` +
        `<td class="num bench-mono"${solvedTip}>${s.solved} / ${s.total}</td>` +
        `<td class="num bench-mono">${s.fastest}</td>` +
        `<td class="num bench-mono"${sgmTip}>${Number.isFinite(s.sgm) ? fmtMetric(s.sgm) : "—"}</td>` +
        `<td class="num bench-ratio-cell"><span class="bench-ratio-wrap">${barPct ? `<span class="bench-bar ${barCls}" style="width:${barPct.toFixed(0)}%"></span>` : ""}<span class="bench-mono">${ratioStr}</span></span></td></tr>`;
    }
    html += `</tbody></table></div>`;

    html += renderProfileSvg(byRank, instances, scores, bestByInst, targetInfid, metric);

    // Heatmap legend + Per-instance matrix
    html += `<div class="bench-head bench-subhead"><h3>Per-instance results</h3>` +
      `<div class="bench-legend" aria-label="Color scale">` +
      `<span class="bench-cell bench-best">≤${fastestTol}× best</span>` +
      `<span class="bench-cell bench-good">≤2×</span>` +
      `<span class="bench-cell bench-mid">≤10×</span>` +
      `<span class="bench-cell bench-slow">&gt;10×</span>` +
      `<span class="bench-cell bench-inacc">inaccurate</span>` +
      `<span class="bench-cell bench-fail">timeout / fail</span></div></div>` +
      `<div class="trends-table-wrap bench-table-wrap"><table class="trends-table bench-matrix"><thead><tr><th scope="col">Instance</th>`;
    for (const s of byRank) html += `<th scope="col" class="num">${esc(s.label)}</th>`;
    html += `</tr></thead><tbody>`;
    for (const inst of instances) {
      const best = bestByInst[inst.id];
      const instLabel = esc(inst.label || inst.id || "Instance");
      const instHtml = inst.hamiltonian
        ? `<a class="trends-tlink" href="${safeBase}hamiltonians/${encodeURIComponent(inst.hamiltonian)}/#tasks">${instLabel}</a>`
        : `<strong>${instLabel}</strong>`;
      html += `<tr><td>${instHtml}${inst.dim ? `<span class="bench-sub">dim ${esc(inst.dim)}${inst.n_steps ? ` · ${esc(inst.n_steps)} steps` : ""}</span>` : ""}</td>`;
      for (const s of byRank) {
        const rec = hasOwn(scores, s.id) && hasOwn(scores[s.id], inst.id) ? scores[s.id][inst.id] : null;
        const st = effectiveStatus(rec, targetInfid, metric);
        const tipParts = [];
        const tipInfid = rec && typeof rec.infidelity === "number" && Number.isFinite(rec.infidelity)
          ? rec.infidelity
          : (metric === "infidelity" && rec && typeof rec.value === "number" && Number.isFinite(rec.value) ? rec.value : null);
        if (tipInfid != null) {
          tipParts.push(`1−F = ${tipInfid.toExponential(1)}`);
        }
        if (rec && typeof rec.evals === "number" && Number.isFinite(rec.evals) && rec.evals >= 0) {
          tipParts.push(`${Math.round(rec.evals)} evals`);
        }
        const tip = tipParts.length ? ` title="${esc(tipParts.join(" · "))}"` : "";
        if (st === "timeout") {
          const tCell = metric === "runtime_s" ? `&gt;${esc(timeout)}s` : "timeout";
          html += `<td class="num bench-cell bench-fail"${tip}>${tCell}</td>`;
        } else if (st === "inaccurate") {
          html += `<td class="num bench-cell bench-inacc"${tip}>inacc</td>`;
        } else if (st === "oom") {
          html += `<td class="num bench-cell bench-fail"${tip}>oom</td>`;
        } else if (st !== "ok") {
          html += `<td class="num bench-cell bench-fail"${tip}>fail</td>`;
        } else {
          const r = relRatio(rec.value, best);
          const cls = r <= fastestTol ? "bench-best" : r <= 2 ? "bench-good" : r <= 10 ? "bench-mid" : "bench-slow";
          html += `<td class="num bench-cell ${cls}"${tip}>${fmtMetric(rec.value)}</td>`;
        }
      }
      html += `</tr>`;
    }
    html += `</tbody></table></div>`;
    suiteView.innerHTML = html;

    suiteView.querySelectorAll("button[data-rsort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = btn.dataset.rsort;
        const defDesc = col === "solved" || col === "fastest";
        const nextDir = sortCol === col ? -sortDir : (defDesc ? -1 : 1);
        renderSuite(suite, col, nextDir, col);
      });
    });

    if (focusSortCol) {
      const targetBtn = suiteView.querySelector(`button[data-rsort="${CSS.escape(focusSortCol)}"]`);
      if (targetBtn) targetBtn.focus();
    }
  }

  let activeSuite = 0;
  if (suites.length > 1) {
    suiteBar.innerHTML = `<div class="problem-filter" role="group" aria-label="Benchmark suite">` +
      suites.map((s, i) => `<button type="button" class="problem-filter-btn" data-suite-idx="${i}" aria-pressed="${i === 0}">${esc(s.title || `Suite ${i + 1}`)}</button>`).join("") +
      `</div>`;
    suiteBar.querySelectorAll("[data-suite-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSuite = Number(btn.dataset.suiteIdx);
        suiteBar.querySelectorAll("[data-suite-idx]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderSuite(suites[activeSuite]);
      });
    });
  }
  renderSuite(suites[0]);
})();
