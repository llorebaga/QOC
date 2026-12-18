/* QOC — site-wide behavior. No dependencies. */
(function () {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  /* ------------------------------------------------------------ helpers */
  function readTokens() {
    const cs = getComputedStyle(root);
    const get = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    return {
      teal: get("--brand-teal", "#14969e"),
      jade: get("--brand-jade", "#2d9a72"),
      ochre: get("--brand-ochre", "#c89030"),
      copper: get("--brand-copper", "#c96628"),
      copperInk: get("--brand-copper-ink", "#9e5010"),
      accent: get("--accent", "#0b6e78"),
      ink: get("--ink", "#111820"),
      ink2: get("--ink-2", "#33404d"),
      ink3: get("--ink-3", "#596673"),
      line: get("--line", "#ddd9ce"),
      lineStrong: get("--line-strong", "#c4bfb2"),
      bgElev: get("--bg-elev", "#fcfcf9"),
      dark: currentTheme() === "dark",
    };
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "").trim();
    if (h.length === 3) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    const n = parseInt(h.slice(0, 6), 16);
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [20, 150, 158];
  }

  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }

  function sampleArc(stops, t) {
    const u = Math.max(0, Math.min(1, t)) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(u));
    const k = u - i;
    const c1 = stops[i], c2 = stops[i + 1];
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * k),
      Math.round(c1[1] + (c2[1] - c1[1]) * k),
      Math.round(c1[2] + (c2[2] - c1[2]) * k),
    ];
  }

  /* ------------------------------------------------------------ theme */
  function currentTheme() {
    return root.dataset.theme || (prefersDark.matches ? "dark" : "light");
  }

  function syncThemeButtons() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    const label = `Switch to ${next} theme`;
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem("qoc-theme", theme); } catch (e) { /* storage unavailable */ }
    syncThemeButtons();
    document.dispatchEvent(new CustomEvent("qoc:theme", { detail: theme }));
  }

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
  });
  syncThemeButtons();
  prefersDark.addEventListener("change", () => {
    if (!root.dataset.theme) {
      syncThemeButtons();
      document.dispatchEvent(new CustomEvent("qoc:theme", { detail: currentTheme() }));
    }
  });

  /* ------------------------------------------------------------ mobile nav */
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.getElementById("site-nav");
  if (navToggle) {
    const close = (returnFocus) => {
      if (!document.body.classList.contains("nav-open")) return;
      document.body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
      if (returnFocus) navToggle.focus();
    };
    navToggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("click", (e) => {
      if (!document.body.classList.contains("nav-open")) return;
      if (navToggle.contains(e.target) || (siteNav && siteNav.contains(e.target))) return;
      close(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const inside = siteNav && siteNav.contains(document.activeElement);
        close(Boolean(inside));
      }
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 1080) close(false); });
  }

  /* ------------------------------------------------------------ hero waves
     Three whisper-calm, phase-coherent Gaussian control-pulse envelopes that
     dissolve cleanly into the margins and above the bottom stat ledger. */
  const canvas = document.querySelector(".hero-waves");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const packets = [
      { y: 0.24, amp: 22, sigma: 0.20, k: 0.032, chirp: 0.000034, speed: 0.007, phase: 0.0, x0: 0.22, color: "teal" },
      { y: 0.52, amp: 28, sigma: 0.24, k: 0.024, chirp: -0.000026, speed: -0.006, phase: 1.4, x0: 0.74, color: "jade" },
      { y: 0.76, amp: 18, sigma: 0.19, k: 0.030, chirp: 0.000030, speed: 0.0065, phase: 2.3, x0: 0.44, color: "copper" },
    ];
    let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now();
    let tok = readTokens();
    let cachedGrads = [];

    const buildGrads = () => {
      cachedGrads = packets.map((p) => {
        const col = tok[p.color] || tok.teal;
        const g = ctx.createLinearGradient(0, 0, Math.max(1, w), 0);
        g.addColorStop(0, rgba(col, 0));
        g.addColorStop(0.16, rgba(col, 0.78));
        g.addColorStop(0.84, rgba(col, 0.78));
        g.addColorStop(1, rgba(col, 0));
        return g;
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrads();
    };

    const draw = (time) => {
      const t = (time - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (w < 10 || h < 10) return;

      packets.forEach((p, pi) => {
        const span = 1.6;
        const cx = ((((p.x0 + p.speed * t) % span) + span) % span - 0.3) * w;
        const cy = p.y * h;
        const sigma = Math.max(96, p.sigma * w);
        const col = tok[p.color] || tok.teal;

        // Whisper-faint dashed Gaussian envelope (±env)
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = rgba(col, tok.dark ? 0.18 : 0.16);
        ctx.lineWidth = 0.85;
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          let started = false;
          for (let x = Math.max(0, cx - sigma * 2.3); x <= Math.min(w, cx + sigma * 2.3); x += 5) {
            const dx = x - cx;
            const env = Math.exp(-((dx / sigma) ** 2));
            const y = cy + sign * p.amp * env;
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Chirped carrier wave packet
        ctx.strokeStyle = cachedGrads[pi] || rgba(col, 0.7);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const dx = x - cx;
          const env = Math.exp(-((dx / sigma) ** 2));
          const arg = p.k * dx + p.chirp * dx * dx + p.phase + t * 0.48;
          const y = cy - p.amp * env * Math.cos(arg);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Softly fade wave field above bottom ledger
      const fade = ctx.createLinearGradient(0, h * 0.72, 0, h);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, "rgba(0,0,0,1)");
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      ctx.restore();

      if (!reducedMotion && visible && !document.hidden) raf = requestAnimationFrame(draw);
    };

    const redrawOnce = () => { tok = readTokens(); buildGrads(); draw(performance.now()); };
    resize();
    window.addEventListener("resize", () => { resize(); if (reducedMotion) redrawOnce(); });
    document.addEventListener("qoc:theme", () => { tok = readTokens(); buildGrads(); if (reducedMotion || !visible) draw(performance.now()); });
    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && visible && !reducedMotion) raf = requestAnimationFrame(draw);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible && !reducedMotion && !document.hidden) raf = requestAnimationFrame(draw);
      }).observe(canvas);
    }
    raf = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------ interactive Bloch sphere
     Right-handed 3D perspective Bloch sphere with genuine RK4 integration of
     r' = Omega(s) x r from |0> = (0, 0, 1) for three canonical optimal-control
     protocols: Shaped pi, DRAG pi/2, and Composite BB1. */
  const stage = document.querySelector("[data-bloch-stage]");
  if (stage) {
    const bCanvas = stage.querySelector(".bloch-canvas");
    const pCanvas = stage.querySelector(".pulse-canvas");
    const metricEl = stage.querySelector("[data-bloch-metric]");
    const tabList = stage.querySelector(".bloch-tabs");
    const tabs = [...stage.querySelectorAll('[role="tab"][data-proto]')];
    const playBtn = stage.querySelector("[data-bloch-play]");
    const viewportEl = stage.querySelector("#bloch-viewport");
    const hintEl = stage.querySelector("[data-bloch-hint]");
    const dismissHint = () => { if (hintEl) hintEl.classList.add("is-dismissed"); };

    if (bCanvas && pCanvas && bCanvas.getContext && pCanvas.getContext) {
      const bCtx = bCanvas.getContext("2d");
      const pCtx = pCanvas.getContext("2d");
      const STEPS = 360;
      const PHI1 = Math.acos(-0.25); // Wimperis BB1: arccos(-1/4) ≈ 104.48°
      const CAM_D = 4.2;             // Gentle perspective camera distance along +z
      const HORIZON = 1 / CAM_D;     // Exact spherical horizon depth on unit sphere
      const SIL_SCALE = CAM_D / Math.sqrt(CAM_D * CAM_D - 1);
      const DEFAULT_YAW = -2.20;     // Textbook right-handed view: |+> front-left, |+i> front-right
      const DEFAULT_PITCH = 0.36;

      const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ];

      function integrate(omegaFn, steps) {
        const ds = 1 / steps;
        let r = [0, 0, 1];
        const traj = new Array(steps + 1);
        const ctrl = new Array(steps + 1);
        let maxU = 1e-6;
        traj[0] = r.slice();
        ctrl[0] = omegaFn(0);
        for (let i = 0; i < steps; i++) {
          const s = i * ds;
          const k1 = cross(omegaFn(s), r);
          const w2 = omegaFn(s + 0.5 * ds);
          const k2 = cross(w2, [r[0] + 0.5 * ds * k1[0], r[1] + 0.5 * ds * k1[1], r[2] + 0.5 * ds * k1[2]]);
          const k3 = cross(w2, [r[0] + 0.5 * ds * k2[0], r[1] + 0.5 * ds * k2[1], r[2] + 0.5 * ds * k2[2]]);
          const w4 = omegaFn(s + ds);
          const k4 = cross(w4, [r[0] + ds * k3[0], r[1] + ds * k3[1], r[2] + ds * k3[2]]);
          r = [
            r[0] + (ds / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
            r[1] + (ds / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
            r[2] + (ds / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
          ];
          const norm = Math.hypot(r[0], r[1], r[2]) || 1;
          r[0] /= norm; r[1] /= norm; r[2] /= norm;
          traj[i + 1] = r.slice();
          ctrl[i + 1] = w4;
          maxU = Math.max(maxU, Math.abs(w4[0]), Math.abs(w4[1]), Math.abs(w4[2]));
        }
        return { traj, ctrl, maxU };
      }

      function calibrate2D(makeOmega, target, p0, p1, s0, s1) {
        const loss = (a, b) => {
          const { traj } = integrate(makeOmega(a, b), 180);
          const rf = traj[traj.length - 1];
          return 1 - (rf[0] * target[0] + rf[1] * target[1] + rf[2] * target[2]);
        };
        let a = p0, b = p1, best = loss(a, b);
        for (let iter = 0; iter < 24 && best > 1e-12; iter++) {
          let improved = false;
          for (const [da, db] of [[s0, 0], [-s0, 0], [0, s1], [0, -s1]]) {
            const v = loss(a + da, b + db);
            if (v < best) { best = v; a += da; b += db; improved = true; }
          }
          if (!improved) { s0 *= 0.45; s1 *= 0.45; }
        }
        return [a, b];
      }

      function buildProtocols() {
        const hann = (s) => {
          if (s <= 0 || s >= 1) return 0;
          const v = Math.sin(Math.PI * s);
          return v * v;
        };

        // 0: Shaped pi inversion |0> -> |1> (smooth Hann Q + asymmetric I + calibrated detuning; front-hemisphere arc)
        const shapedTarget = [0, 0, -1];
        const makeShaped = (A, d) => (s) => {
          const w = hann(s);
          const ux = -A * 0.58 * w * Math.sin(2 * Math.PI * s);
          const uy = A * w * Math.cos(0.95 * Math.sin(2 * Math.PI * s));
          return [ux, uy, d * w];
        };
        const [sA, sD] = calibrate2D(makeShaped, shapedTarget, 2.25 * Math.PI, 0.2, 0.45, 0.45);
        const shaped = integrate(makeShaped(sA, sD), STEPS);

        // 1: DRAG-shaped pi/2 |0> -> |+> (2-level illustrative pulse: Hann Y + derivative X + quadratic Stark detuning)
        const dragTarget = [1, 0, 0];
        const makeDrag = (A, d) => (s) => {
          const w = hann(s);
          const dw = Math.PI * Math.sin(2 * Math.PI * s);
          const beta = 0.24;
          return [-beta * A * dw, A * w, d * w * w];
        };
        const [dA, dD] = calibrate2D(makeDrag, dragTarget, Math.PI, -1.5, 0.5, 0.8);
        const drag = integrate(makeDrag(dA, dD), STEPS);

        // 2: Composite BB1 (Wimperis 1994) |0> -> |1> using 5 Hann-windowed sub-pulses
        // (pi/2)_0 · (pi)_{phi1} · (2pi)_{3 phi1} · (pi)_{phi1} · (pi/2)_0
        const bb1Segs = [
          { len: 0.1, area: 0.5 * Math.PI, phi: 0, label: "π/2" },
          { len: 0.2, area: Math.PI, phi: PHI1, label: "π" },
          { len: 0.4, area: 2 * Math.PI, phi: 3 * PHI1, label: "2π" },
          { len: 0.2, area: Math.PI, phi: PHI1, label: "π" },
          { len: 0.1, area: 0.5 * Math.PI, phi: 0, label: "π/2" },
        ];
        const bb1Target = [0, 0, -1];
        const bb1Omega = (s) => {
          let acc = 0;
          for (const seg of bb1Segs) {
            if (s <= acc + seg.len + 1e-12) {
              const u = (s - acc) / seg.len;
              const amp = (2 * seg.area / seg.len) * hann(u);
              return [amp * Math.cos(seg.phi), amp * Math.sin(seg.phi), 0];
            }
            acc += seg.len;
          }
          return [0, 0, 0];
        };
        const bb1 = integrate(bb1Omega, STEPS);

        return [
          { name: "Shaped π", target: shapedTarget, targetLabel: "|1⟩", duration: 4.8, hasUz: true, ...shaped },
          { name: "DRAG π/2", target: dragTarget, targetLabel: "|+⟩", duration: 4.4, hasUz: true, ...drag },
          { name: "Composite BB1", target: bb1Target, targetLabel: "|1⟩", duration: 6.2, hasUz: false, segs: bb1Segs, ...bb1 },
        ];
      }

      const protos = buildProtocols();
      let active = 0;
      let tok = readTokens();
      let bw = 0, bh = 0, pw = 0, ph = 0;
      let orbitYaw = DEFAULT_YAW, orbitPitch = DEFAULT_PITCH;
      let parallaxYaw = 0, parallaxPitch = 0;
      let yaw = DEFAULT_YAW, pitch = DEFAULT_PITCH;
      let dragging = false, dragX = 0, dragY = 0;
      let scrubbing = false;
      let paused = reducedMotion;
      let frac = reducedMotion ? 1 : 0;
      let holdElapsed = 0;
      let lockedFired = false;
      let lockStart = 0;
      let visible = true, raf = 0;
      let lastNow = performance.now();
      let autoAdvance = !reducedMotion;

      function updatePlayBtn() {
        if (!playBtn) return;
        playBtn.setAttribute("aria-pressed", String(paused));
        playBtn.setAttribute("aria-label", paused ? "Play trajectory" : "Pause trajectory");
        playBtn.setAttribute("title", paused ? "Play trajectory" : "Pause trajectory");
        const iconPlay = playBtn.querySelector(".i-play");
        const iconPause = playBtn.querySelector(".i-pause");
        if (iconPlay) iconPlay.toggleAttribute("hidden", !paused);
        if (iconPause) iconPause.toggleAttribute("hidden", paused);
      }

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        bw = bCanvas.clientWidth; bh = bCanvas.clientHeight;
        bCanvas.width = Math.max(1, Math.round(bw * dpr));
        bCanvas.height = Math.max(1, Math.round(bh * dpr));
        bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        pw = pCanvas.clientWidth; ph = pCanvas.clientHeight;
        pCanvas.width = Math.max(1, Math.round(pw * dpr));
        pCanvas.height = Math.max(1, Math.round(ph * dpr));
        pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function selectProto(idx, userTriggered, focusTab) {
        active = ((idx % protos.length) + protos.length) % protos.length;
        let activeTabId = "";
        tabs.forEach((btn) => {
          const on = Number(btn.dataset.proto) === active;
          btn.setAttribute("aria-selected", String(on));
          btn.setAttribute("tabindex", on ? "0" : "-1");
          if (on) activeTabId = btn.id || "";
          if (on && focusTab) btn.focus();
        });
        if (viewportEl && activeTabId) viewportEl.setAttribute("aria-labelledby", activeTabId);
        frac = paused ? 1 : 0;
        holdElapsed = 0;
        lockedFired = false;
        lockStart = 0;
        if (userTriggered) autoAdvance = false;
        if (paused || reducedMotion) render(performance.now());
      }

      tabs.forEach((btn) => {
        btn.addEventListener("click", () => selectProto(Number(btn.dataset.proto), true, false));
      });
      if (tabList) {
        tabList.addEventListener("keydown", (e) => {
          const idx = tabs.indexOf(document.activeElement);
          if (idx === -1) return;
          let next = -1;
          if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
          else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = tabs.length - 1;
          if (next !== -1) {
            e.preventDefault();
            selectProto(next, true, true);
          }
        });
      }

      if (playBtn) {
        playBtn.addEventListener("click", () => {
          paused = !paused;
          if (!paused && frac >= 0.999) { frac = 0; holdElapsed = 0; lockedFired = false; }
          autoAdvance = false;
          updatePlayBtn();
          lastNow = performance.now();
          if (!paused && visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }
          else render(performance.now());
        });
        updatePlayBtn();
      }

      // Persistent click-drag orbit + gentle additive parallax (double-click resets view)
      bCanvas.addEventListener("pointerdown", (e) => {
        dragging = true; dragX = e.clientX; dragY = e.clientY;
        dismissHint();
        bCanvas.setPointerCapture(e.pointerId);
      });
      bCanvas.addEventListener("pointermove", (e) => {
        if (dragging) {
          orbitYaw += (e.clientX - dragX) * 0.008;
          orbitPitch = Math.max(-0.95, Math.min(0.95, orbitPitch + (e.clientY - dragY) * 0.008));
          dragX = e.clientX; dragY = e.clientY;
          if (reducedMotion || paused) {
            yaw = orbitYaw + parallaxYaw; pitch = orbitPitch + parallaxPitch;
            render(performance.now());
          }
        } else {
          const rect = bCanvas.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
          parallaxYaw = nx * 0.065;
          parallaxPitch = ny * 0.045;
        }
      });
      const endDrag = () => { dragging = false; };
      bCanvas.addEventListener("pointerup", endDrag);
      bCanvas.addEventListener("pointercancel", endDrag);
      bCanvas.addEventListener("pointerleave", () => {
        dragging = false;
        parallaxYaw = 0;
        parallaxPitch = 0;
      });
      bCanvas.addEventListener("dblclick", () => {
        orbitYaw = DEFAULT_YAW;
        orbitPitch = DEFAULT_PITCH;
        if (reducedMotion || paused) { yaw = orbitYaw; pitch = orbitPitch; render(performance.now()); }
      });

      // Interactive pulse scrubber on .pulse-canvas (pointer + keyboard slider)
      const setScrubFrac = (nextFrac) => {
        frac = Math.max(0, Math.min(1, nextFrac));
        holdElapsed = 0;
        if (frac < 0.96) lockedFired = false;
        const pct = Math.round(frac * 100);
        pCanvas.setAttribute("aria-valuenow", String(pct));
        pCanvas.setAttribute("aria-valuetext", `${pct}%`);
        render(performance.now());
      };
      const scrubAt = (clientX) => {
        const rect = pCanvas.getBoundingClientRect();
        const padL = 30, padR = 10;
        const iw = Math.max(1, rect.width - padL - padR);
        setScrubFrac((clientX - rect.left - padL) / iw);
      };
      pCanvas.addEventListener("pointerdown", (e) => {
        scrubbing = true;
        paused = true;
        autoAdvance = false;
        dismissHint();
        updatePlayBtn();
        pCanvas.setPointerCapture(e.pointerId);
        scrubAt(e.clientX);
      });
      pCanvas.addEventListener("pointermove", (e) => {
        if (scrubbing) scrubAt(e.clientX);
      });
      const endScrub = () => { scrubbing = false; };
      pCanvas.addEventListener("pointerup", endScrub);
      pCanvas.addEventListener("pointercancel", endScrub);
      pCanvas.addEventListener("keydown", (e) => {
        const step = e.shiftKey ? 0.1 : 0.025;
        let next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = frac + step;
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = frac - step;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = 1;
        if (next !== null) {
          e.preventDefault();
          paused = true;
          autoAdvance = false;
          dismissHint();
          updatePlayBtn();
          setScrubFrac(next);
        }
      });

      // Right-handed 3D perspective projection (det = +1; z = -y2 is toward viewer)
      function project(v, cx, cy, R, cyw, syw, cpt, spt) {
        const x1 = v[0] * cyw - v[1] * syw;
        const y1 = v[0] * syw + v[1] * cyw;
        const z1 = v[2];
        const y2 = y1 * cpt - z1 * spt;
        const z2 = y1 * spt + z1 * cpt;
        const depth = -y2; // + toward viewer
        const s = CAM_D / (CAM_D - depth);
        return { x: cx + x1 * R * s, y: cy - z2 * R * s, z: depth, s };
      }

      // Batched hemisphere circle drawer: 1 path per hemisphere -> smooth dashes, tiny draw count
      function drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, ptFn, frontHalf, stroke, lw, dashed) {
        const N = 96;
        bCtx.save();
        bCtx.strokeStyle = stroke;
        bCtx.lineWidth = lw;
        bCtx.setLineDash(dashed ? [2.5, 4] : []);
        bCtx.beginPath();
        let prev = project(ptFn(0), cx, cy, R, cyw, syw, cpt, spt);
        let penDown = false;
        for (let i = 1; i <= N; i++) {
          const cur = project(ptFn((i / N) * Math.PI * 2), cx, cy, R, cyw, syw, cpt, spt);
          const isFront = 0.5 * (prev.z + cur.z) >= HORIZON;
          if (isFront === frontHalf) {
            if (!penDown) { bCtx.moveTo(prev.x, prev.y); penDown = true; }
            bCtx.lineTo(cur.x, cur.y);
          } else {
            penDown = false;
          }
          prev = cur;
        }
        bCtx.stroke();
        bCtx.restore();
      }

      // Batched 24-bucket chroma-preserving trajectory ribbon for front or back hemisphere
      function drawRibbonHalf(projTraj, endIdx, frontHalf, arcStops) {
        const BUCKETS = 24;
        bCtx.save();
        bCtx.lineCap = "round";
        bCtx.lineJoin = "round";
        bCtx.lineWidth = frontHalf ? 2.6 : 1.55;
        const alpha = frontHalf ? 0.96 : 0.34;
        for (let b = 0; b < BUCKETS; b++) {
          const i0 = Math.max(1, Math.floor((b / BUCKETS) * STEPS) + 1);
          const i1 = Math.min(endIdx, Math.floor(((b + 1) / BUCKETS) * STEPS));
          if (i0 > i1) continue;
          const rgb = sampleArc(arcStops, (b + 0.5) / BUCKETS);
          bCtx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
          bCtx.beginPath();
          let penDown = false;
          for (let i = i0; i <= i1; i++) {
            const p0 = projTraj[i - 1], p1 = projTraj[i];
            const isFront = 0.5 * (p0.z + p1.z) >= HORIZON;
            if (isFront === frontHalf) {
              if (!penDown) { bCtx.moveTo(p0.x, p0.y); penDown = true; }
              bCtx.lineTo(p1.x, p1.y);
            } else {
              penDown = false;
            }
          }
          bCtx.stroke();
        }
        bCtx.restore();
      }

      function drawPulse(proto, curFrac) {
        pCtx.clearRect(0, 0, pw, ph);
        if (pw < 20 || ph < 10) return;
        const padL = 30, padR = 10, padTop = proto.segs ? 13 : 6, padBot = 6;
        const iw = pw - padL - padR;
        const mid = padTop + (ph - padTop - padBot) * 0.5;
        const halfH = Math.max(8, (ph - padTop - padBot) * 0.5 - 2);
        const scaleY = halfH / proto.maxU;
        const sx = (s) => padL + s * iw;

        // BB1 sub-pulse dividers & micro-labels
        if (proto.segs) {
          pCtx.save();
          pCtx.strokeStyle = rgba(tok.lineStrong, 0.55);
          pCtx.lineWidth = 0.75;
          pCtx.font = "500 9px 'JetBrains Mono', ui-monospace, monospace";
          pCtx.fillStyle = tok.ink3;
          pCtx.textAlign = "center";
          pCtx.textBaseline = "top";
          let acc = 0;
          proto.segs.forEach((seg, idx) => {
            if (idx > 0) {
              const x = sx(acc);
              pCtx.beginPath(); pCtx.moveTo(x, padTop - 2); pCtx.lineTo(x, ph - padBot); pCtx.stroke();
            }
            pCtx.fillText(seg.label, sx(acc + seg.len * 0.5), 1);
            acc += seg.len;
          });
          pCtx.restore();
        }

        // Baseline
        pCtx.strokeStyle = tok.line;
        pCtx.lineWidth = 1;
        pCtx.beginPath();
        pCtx.moveTo(padL, mid);
        pCtx.lineTo(pw - padR, mid);
        pCtx.stroke();

        // Subtle piecewise-constant bars for u_x
        const bars = 40;
        const barW = iw / bars;
        pCtx.fillStyle = rgba(tok.teal, tok.dark ? 0.14 : 0.11);
        for (let i = 0; i < bars; i++) {
          const idx = Math.round(((i + 0.5) / bars) * STEPS);
          const vx = proto.ctrl[idx][0] * scaleY;
          pCtx.fillRect(padL + i * barW + 0.6, vx >= 0 ? mid - vx : mid, Math.max(1, barW - 1.2), Math.abs(vx));
        }

        const drawTrace = (comp, color, alphaFull, alphaActive, dashed, lwActive) => {
          pCtx.save();
          if (dashed) pCtx.setLineDash([3, 3]);
          pCtx.lineWidth = 1.1;
          pCtx.strokeStyle = rgba(color, alphaFull);
          pCtx.beginPath();
          for (let i = 0; i <= STEPS; i += 2) {
            const x = sx(i / STEPS), y = mid - proto.ctrl[i][comp] * scaleY;
            i === 0 ? pCtx.moveTo(x, y) : pCtx.lineTo(x, y);
          }
          pCtx.stroke();

          const end = Math.round(curFrac * STEPS);
          pCtx.lineWidth = lwActive;
          pCtx.strokeStyle = rgba(color, alphaActive);
          pCtx.beginPath();
          for (let i = 0; i <= end; i++) {
            const x = sx(i / STEPS), y = mid - proto.ctrl[i][comp] * scaleY;
            i === 0 ? pCtx.moveTo(x, y) : pCtx.lineTo(x, y);
          }
          pCtx.stroke();
          pCtx.restore();
        };

        if (proto.hasUz) drawTrace(2, tok.ink3, 0.25, 0.72, true, 1.35);
        drawTrace(1, tok.copperInk, 0.28, 0.92, false, 1.75);
        drawTrace(0, tok.accent, 0.30, 0.96, false, 1.85);

        // Moving time cursor + scrub diamond handle
        const cx = sx(curFrac);
        pCtx.strokeStyle = rgba(tok.ink, 0.48);
        pCtx.lineWidth = 1;
        pCtx.beginPath();
        pCtx.moveTo(cx, padTop);
        pCtx.lineTo(cx, ph - padBot);
        pCtx.stroke();

        pCtx.fillStyle = tok.accent;
        pCtx.beginPath();
        pCtx.moveTo(cx, padTop - 1);
        pCtx.lineTo(cx + 3.5, padTop + 2.5);
        pCtx.lineTo(cx, padTop + 6);
        pCtx.lineTo(cx - 3.5, padTop + 2.5);
        pCtx.closePath();
        pCtx.fill();

        // Accessible left-margin labels with uniform typographic subscripts (u_x, u_y, optional u_z)
        const drawSubLabel = (base, sub, xRight, y, color) => {
          pCtx.fillStyle = color;
          pCtx.textAlign = "right";
          pCtx.textBaseline = "middle";
          pCtx.font = "500 7px 'JetBrains Mono', ui-monospace, monospace";
          const sw = pCtx.measureText(sub).width;
          pCtx.fillText(sub, xRight, y + 2.5);
          pCtx.font = "500 9.5px 'JetBrains Mono', ui-monospace, monospace";
          pCtx.fillText(base, xRight - sw - 0.5, y);
        };
        if (proto.hasUz) {
          drawSubLabel("u", "x", padL - 6, mid - 14, tok.accent);
          drawSubLabel("u", "y", padL - 6, mid, tok.copperInk);
          drawSubLabel("u", "z", padL - 6, mid + 14, tok.ink3);
        } else {
          drawSubLabel("u", "x", padL - 6, mid - 10, tok.accent);
          drawSubLabel("u", "y", padL - 6, mid + 10, tok.copperInk);
        }
        const pct = Math.round(curFrac * 100);
        pCanvas.setAttribute("aria-valuenow", String(pct));
        pCanvas.setAttribute("aria-valuetext", `${pct}%`);
      }

      function render(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        const proto = protos[active];
        const hold = 1.5;

        if (!paused && !scrubbing) {
          if (frac < 1) {
            frac = Math.min(1, frac + dt / proto.duration);
          } else {
            holdElapsed += dt;
            if (holdElapsed >= hold) {
              if (autoAdvance) selectProto(active + 1, false, false);
              else { frac = 0; holdElapsed = 0; lockedFired = false; }
            }
          }
        }

        // Frame-rate-independent camera damping + subtle idle sway
        const drift = (!reducedMotion && !dragging && !paused) ? Math.sin(now * 0.00028) * 0.06 : 0;
        const alpha = 1 - Math.exp(-6.5 * dt);
        yaw += (orbitYaw + parallaxYaw + drift - yaw) * alpha;
        pitch += (orbitPitch + parallaxPitch - pitch) * alpha;

        const curProto = protos[active];
        bCtx.clearRect(0, 0, bw, bh);
        if (bw >= 40 && bh >= 40) {
          const cx = bw * 0.5;
          const cy = bh * 0.5;
          const R = Math.min(bw, bh) * 0.34;
          const Rsil = R * SIL_SCALE;
          const cyw = Math.cos(yaw), syw = Math.sin(yaw);
          const cpt = Math.cos(pitch), spt = Math.sin(pitch);
          const endIdx = Math.round(frac * STEPS);
          const projTraj = curProto.traj.map((v) => project(v, cx, cy, R, cyw, syw, cpt, spt));
          const arcStops = [hexToRgb(tok.teal), hexToRgb(tok.jade), hexToRgb(tok.ochre), hexToRgb(tok.copper)];

          const eqFn = (a) => [Math.cos(a), Math.sin(a), 0];
          const mxFn = (a) => [Math.cos(a), 0, Math.sin(a)];
          const myFn = (a) => [0, Math.cos(a), Math.sin(a)];

          // Layer 1: Sphere ambient fill & back-hemisphere wireframe
          const sphGrad = bCtx.createRadialGradient(cx - Rsil * 0.28, cy - Rsil * 0.32, Rsil * 0.08, cx, cy, Rsil);
          if (tok.dark) {
            sphGrad.addColorStop(0, "rgba(56,182,188,0.10)");
            sphGrad.addColorStop(0.68, "rgba(45,154,114,0.04)");
            sphGrad.addColorStop(1, "rgba(0,0,0,0.16)");
          } else {
            sphGrad.addColorStop(0, "rgba(255,255,255,0.68)");
            sphGrad.addColorStop(0.72, "rgba(20,150,158,0.035)");
            sphGrad.addColorStop(1, "rgba(17,24,32,0.055)");
          }
          bCtx.fillStyle = sphGrad;
          bCtx.beginPath();
          bCtx.arc(cx, cy, Rsil, 0, Math.PI * 2);
          bCtx.fill();

          const bEqCol = rgba(tok.lineStrong, tok.dark ? 0.32 : 0.42);
          const bMerCol = rgba(tok.lineStrong, tok.dark ? 0.18 : 0.24);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, eqFn, false, bEqCol, 1.0, true);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, mxFn, false, bMerCol, 0.8, true);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, myFn, false, bMerCol, 0.8, true);

          // Layer 2: Back-hemisphere full ghost & active trajectory ribbon
          bCtx.save();
          bCtx.strokeStyle = rgba(tok.ink3, tok.dark ? 0.14 : 0.12);
          bCtx.lineWidth = 0.95;
          bCtx.beginPath();
          let penDown = false;
          for (let i = 1; i <= STEPS; i++) {
            const p0 = projTraj[i - 1], p1 = projTraj[i];
            if (0.5 * (p0.z + p1.z) < HORIZON) {
              if (!penDown) { bCtx.moveTo(p0.x, p0.y); penDown = true; }
              bCtx.lineTo(p1.x, p1.y);
            } else penDown = false;
          }
          bCtx.stroke();
          bCtx.restore();
          drawRibbonHalf(projTraj, endIdx, false, arcStops);

          // Layer 3: Translucent equatorial plane, cardinal ticks, equatorial shadow & drop-line
          bCtx.save();
          bCtx.fillStyle = rgba(tok.accent, tok.dark ? 0.045 : 0.038);
          bCtx.beginPath();
          for (let i = 0; i <= 72; i++) {
            const pt = project(eqFn((i / 72) * Math.PI * 2), cx, cy, R, cyw, syw, cpt, spt);
            i === 0 ? bCtx.moveTo(pt.x, pt.y) : bCtx.lineTo(pt.x, pt.y);
          }
          bCtx.closePath();
          bCtx.fill();

          // Subtle equatorial shadow of traversed trajectory
          bCtx.strokeStyle = rgba(tok.jade, tok.dark ? 0.24 : 0.18);
          bCtx.lineWidth = 1.0;
          bCtx.beginPath();
          for (let i = 0; i <= endIdx; i += 2) {
            const rv = curProto.traj[i];
            const pt = project([rv[0], rv[1], 0], cx, cy, R, cyw, syw, cpt, spt);
            i === 0 ? bCtx.moveTo(pt.x, pt.y) : bCtx.lineTo(pt.x, pt.y);
          }
          bCtx.stroke();

          // Cartesian axes (faint) + cardinal ticks on equator
          bCtx.strokeStyle = rgba(tok.ink3, tok.dark ? 0.24 : 0.26);
          bCtx.lineWidth = 0.85;
          for (const axis of [[[-1, 0, 0], [1, 0, 0]], [[0, -1, 0], [0, 1, 0]], [[0, 0, -1], [0, 0, 1]]]) {
            const p0 = project(axis[0], cx, cy, R, cyw, syw, cpt, spt);
            const p1 = project(axis[1], cx, cy, R, cyw, syw, cpt, spt);
            bCtx.beginPath(); bCtx.moveTo(p0.x, p0.y); bCtx.lineTo(p1.x, p1.y); bCtx.stroke();
          }

          // Vertical dotted drop-line from r(t) down to equatorial projection [rx, ry, 0]
          const rCur = curProto.traj[endIdx];
          const rp = projTraj[endIdx];
          const rFoot = project([rCur[0], rCur[1], 0], cx, cy, R, cyw, syw, cpt, spt);
          if (Math.abs(rCur[2]) > 0.04) {
            bCtx.setLineDash([2, 3]);
            bCtx.strokeStyle = rgba(tok.ink3, 0.55);
            bCtx.lineWidth = 1.0;
            bCtx.beginPath();
            bCtx.moveTo(rp.x, rp.y);
            bCtx.lineTo(rFoot.x, rFoot.y);
            bCtx.stroke();
            bCtx.setLineDash([]);
            bCtx.fillStyle = rgba(tok.ink3, 0.65);
            bCtx.beginPath();
            bCtx.arc(rFoot.x, rFoot.y, 2.2 * rFoot.s, 0, Math.PI * 2);
            bCtx.fill();
          }
          bCtx.restore();

          // Layer 4: Outer silhouette rim with subtle Fresnel edge
          bCtx.strokeStyle = rgba(tok.lineStrong, tok.dark ? 0.82 : 0.88);
          bCtx.lineWidth = 1.15;
          bCtx.beginPath();
          bCtx.arc(cx, cy, Rsil, 0, Math.PI * 2);
          bCtx.stroke();

          // Layer 5: Sculptural Bloch vector r(t) + tapered 3D arrowhead + target-lock ring
          const fid = Math.max(0, Math.min(1, 0.5 * (1 + rCur[0] * curProto.target[0] + rCur[1] * curProto.target[1] + rCur[2] * curProto.target[2])));
          if (fid >= 0.996 && !lockedFired && !reducedMotion) {
            lockedFired = true;
            lockStart = now;
          }

          const tp = project(curProto.target, cx, cy, R, cyw, syw, cpt, spt);
          bCtx.strokeStyle = tok.copper;
          bCtx.lineWidth = 1.8;
          bCtx.beginPath();
          bCtx.arc(tp.x, tp.y, 7.2 * tp.s, 0, Math.PI * 2);
          bCtx.stroke();
          bCtx.fillStyle = rgba(tok.copper, 0.18);
          bCtx.fill();

          if (lockStart > 0) {
            const uLock = (now - lockStart) / 550;
            if (uLock >= 0 && uLock < 1) {
              bCtx.save();
              bCtx.strokeStyle = rgba(tok.copper, (1 - uLock) * 0.72);
              bCtx.lineWidth = 1.25;
              bCtx.beginPath();
              bCtx.arc(tp.x, tp.y, (9 + uLock * 13) * tp.s, 0, Math.PI * 2);
              bCtx.stroke();
              bCtx.restore();
            }
          }

          // Initial state dot |0>
          const sp0 = project([0, 0, 1], cx, cy, R, cyw, syw, cpt, spt);
          bCtx.fillStyle = tok.teal;
          bCtx.beginPath();
          bCtx.arc(sp0.x, sp0.y, 3.4 * sp0.s, 0, Math.PI * 2);
          bCtx.fill();

          // Bloch vector shaft + tapered arrowhead
          const dxv = rp.x - cx, dyv = rp.y - cy;
          const vlen = Math.hypot(dxv, dyv);
          const vecAlpha = rp.z < -0.15 ? 0.68 : 0.96;
          bCtx.save();
          bCtx.strokeStyle = rgba(tok.ink, vecAlpha);
          bCtx.fillStyle = rgba(tok.ink, vecAlpha);
          bCtx.lineWidth = 2.0 * Math.max(0.85, Math.min(1.18, rp.s));
          bCtx.lineCap = "round";
          if (vlen > 10) {
            const ux = dxv / vlen, uy = dyv / vlen;
            const headLen = Math.min(11 * rp.s, vlen * 0.36);
            const headW = 4.2 * rp.s;
            const bx = rp.x - ux * headLen, by = rp.y - uy * headLen;
            bCtx.beginPath();
            bCtx.moveTo(cx, cy);
            bCtx.lineTo(bx, by);
            bCtx.stroke();
            bCtx.beginPath();
            bCtx.moveTo(rp.x, rp.y);
            bCtx.lineTo(bx - uy * headW, by + ux * headW);
            bCtx.lineTo(bx + ux * (headLen * 0.22), by + uy * (headLen * 0.22));
            bCtx.lineTo(bx + uy * headW, by - ux * headW);
            bCtx.closePath();
            bCtx.fill();
          } else {
            bCtx.beginPath();
            bCtx.arc(rp.x, rp.y, 4.4 * rp.s, 0, Math.PI * 2);
            bCtx.fill();
          }
          bCtx.restore();

          // Layer 6: Front-hemisphere wireframe, front ghost & front trajectory ribbon, basis labels
          const fEqCol = rgba(tok.lineStrong, tok.dark ? 0.68 : 0.78);
          const fMerCol = rgba(tok.lineStrong, tok.dark ? 0.36 : 0.44);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, eqFn, true, fEqCol, 1.05, false);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, mxFn, true, fMerCol, 0.85, false);
          drawCircleHalf(cx, cy, R, cyw, syw, cpt, spt, myFn, true, fMerCol, 0.85, false);

          bCtx.save();
          bCtx.strokeStyle = rgba(tok.ink3, tok.dark ? 0.20 : 0.16);
          bCtx.lineWidth = 1.0;
          bCtx.beginPath();
          penDown = false;
          for (let i = 1; i <= STEPS; i++) {
            const p0 = projTraj[i - 1], p1 = projTraj[i];
            if (0.5 * (p0.z + p1.z) >= HORIZON) {
              if (!penDown) { bCtx.moveTo(p0.x, p0.y); penDown = true; }
              bCtx.lineTo(p1.x, p1.y);
            } else penDown = false;
          }
          bCtx.stroke();
          bCtx.restore();
          drawRibbonHalf(projTraj, endIdx, true, arcStops);

          // Depth-aware basis labels with pixel-aware rim clearance & accessible back-hemisphere contrast
          const lblSize = bw < 380 ? 10.5 : 11.5;
          bCtx.font = `500 ${lblSize}px 'JetBrains Mono', 'STIX Two Math', 'DejaVu Sans Mono', ui-monospace, monospace`;
          bCtx.textAlign = "center";
          bCtx.textBaseline = "middle";
          const drawLabel = (text, axisVec) => {
            const pAxis = project(axisVec, cx, cy, R, cyw, syw, cpt, spt);
            const dx = pAxis.x - cx, dy = pAxis.y - cy;
            const dLen = Math.hypot(dx, dy) || 1;
            const padPx = bw < 380 ? 15 : 17;
            // Guarantee label clears the outer rim (and target ring on |1>) at every viewport width
            const targetDist = Math.max(dLen + padPx, Rsil + (axisVec[2] < 0 ? padPx + 2 : padPx - 1));
            const lx = Math.max(16, Math.min(bw - 16, cx + (dx / dLen) * targetDist));
            const ly = Math.max(12, Math.min(bh - 12, cy + (dy / dLen) * targetDist));
            const depthAlpha = 0.72 + 0.28 * Math.max(0, Math.min(1, (pAxis.z + 1) * 0.5));
            bCtx.fillStyle = rgba(tok.ink2, depthAlpha);
            bCtx.fillText(text, lx, ly);
          };
          drawLabel("|0⟩", [0, 0, 1]);
          drawLabel("|1⟩", [0, 0, -1]);
          drawLabel("|+⟩", [1, 0, 0]);
          drawLabel("|+i⟩", [0, 1, 0]);

          // Live fidelity readout
          if (metricEl) {
            metricEl.textContent = `|0⟩ → ${curProto.targetLabel} · F ${fid.toFixed(3)}`;
          }
        }

        drawPulse(curProto, frac);
        if (!paused && visible && !document.hidden) raf = requestAnimationFrame(render);
      }

      resize();
      window.addEventListener("resize", () => { resize(); if (paused) render(performance.now()); });
      document.addEventListener("qoc:theme", () => { tok = readTokens(); if (paused || !visible) render(performance.now()); });
      document.addEventListener("visibilitychange", () => {
        cancelAnimationFrame(raf);
        if (!document.hidden && visible && !paused) {
          lastNow = performance.now();
          raf = requestAnimationFrame(render);
        }
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          cancelAnimationFrame(raf);
          if (visible && !paused && !document.hidden) {
            lastNow = performance.now();
            raf = requestAnimationFrame(render);
          }
        }).observe(stage);
      }
      raf = requestAnimationFrame(render);
    }
  }

  /* ------------------------------------------------------------ papers-per-year chart tooltip & click */
  document.querySelectorAll("[data-chart]").forEach((fig) => {
    const svg = fig.querySelector("svg");
    const tip = fig.querySelector(".chart-tip");
    const wrap = fig.querySelector(".chart-wrap");
    const baseHref = fig.dataset.papersUrl || "";
    const fmt = (n) => Number(n).toLocaleString("en-US");
    const bars = [...fig.querySelectorAll("[data-chart-bar]")];

    // Subtle one-shot bar-rise entrance animation
    if (!reducedMotion && svg && "IntersectionObserver" in window) {
      svg.classList.add("is-waiting");
      bars.forEach((b, idx) => {
        const p = b.querySelector("path");
        if (p) p.style.transitionDelay = `${idx * 14}ms`;
      });
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          svg.classList.remove("is-waiting");
          setTimeout(() => bars.forEach((b) => {
            const p = b.querySelector("path");
            if (p) p.style.transitionDelay = "";
          }), bars.length * 14 + 600);
          io.disconnect();
        }
      }, { threshold: 0.18 });
      io.observe(svg);
    }

    const show = (bar) => {
      const d = bar.dataset;
      svg.classList.add("has-hover");
      bars.forEach((b) => b.classList.toggle("is-hover", b === bar));
      let html = `<strong>${fmt(d.count)} papers</strong>${d.year}`;
      if (d.partial === "true") {
        html = `<strong>${fmt(d.count)} papers so far</strong>${d.year}, to date`;
        if (d.prevYtd) html += `<br>Same period of ${d.prevYear}: ${fmt(d.prevYtd)}`;
      }
      if (baseHref) html += `<span class="chart-tip-hint">Click to browse ${d.year} papers</span>`;
      tip.innerHTML = html;
      tip.hidden = false;
      const br = (bar.querySelector("path") || bar.querySelector(".hit")).getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      let x = br.left - wr.left + br.width / 2 - tip.offsetWidth / 2;
      x = Math.max(0, Math.min(wr.width - tip.offsetWidth, x));
      const y = Math.max(0, br.top - wr.top - tip.offsetHeight - 28);
      tip.style.transform = `translate(${x}px, ${y}px)`;
    };
    const hide = () => {
      tip.hidden = true;
      svg.classList.remove("has-hover");
      bars.forEach((b) => b.classList.remove("is-hover"));
    };
    const openYear = (bar) => {
      if (baseHref && bar.dataset.year) {
        window.location.href = `${baseHref}?year=${encodeURIComponent(bar.dataset.year)}`;
      }
    };
    bars.forEach((bar) => {
      bar.addEventListener("mouseenter", () => show(bar));
      bar.addEventListener("focus", () => show(bar));
      bar.addEventListener("mouseleave", hide);
      bar.addEventListener("blur", hide);
      bar.addEventListener("click", () => openYear(bar));
      bar.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openYear(bar); }
      });
    });
  });

  /* ------------------------------------------------------------ TOC scroll-spy */
  document.querySelectorAll(".toc").forEach((nav) => {
    const items = [...nav.querySelectorAll('a[href^="#"]')].map((link) => {
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      return { link, target: document.getElementById(id) };
    }).filter((item) => item.target);
    if (!items.length) return;

    let ticking = false;
    const setActive = (activeLink) => {
      for (const { link } of items) {
        const on = link === activeLink;
        link.classList.toggle("is-current", on);
        if (on) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    };
    const update = () => {
      ticking = false;
      const header = document.querySelector(".site-header");
      const offset = (header ? header.offsetHeight : 64) + 36;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActive(items[items.length - 1].link);
        return;
      }
      let current = items[0].link;
      for (const { link, target } of items) {
        if (target.getBoundingClientRect().top <= offset) current = link;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    for (const { link } of items) {
      link.addEventListener("click", () => {
        setActive(link);
        requestAnimationFrame(update);
      });
    }
    update();
  });

  /* ------------------------------------------------------------ contribute form */
  const cForm = document.querySelector("[data-contribute-form]");
  if (cForm) {
    const recipient = cForm.dataset.recipient || "llorebaga@gmail.com";
    const status = cForm.querySelector("[data-contribute-status]");
    const confirmBox = cForm.querySelector("[data-contribute-confirm]");
    const confirmCopy = cForm.querySelector("[data-confirm-copy]");
    const copyBtn = cForm.querySelector("[data-contribute-copy]");
    const topicEl = cForm.elements.namedItem("topic");
    const titleEl = cForm.elements.namedItem("title");
    const nameEl = cForm.elements.namedItem("name");
    const emailEl = cForm.elements.namedItem("email");
    const refEl = cForm.elements.namedItem("reference");
    const refLabelEl = cForm.querySelector("[data-ref-label]");
    const msgEl = cForm.elements.namedItem("message");

    const REF_META = {
      "update": { label: "Page URL or topic", ph: "e.g. /topics/grape/ or section name" },
      "problem": { label: "Source paper (DOI or arXiv ID)", ph: "e.g. arXiv:2204.07938 or 10.1140/epjqt/..." },
      "group": { label: "Group website URL", ph: "https://..." },
      "benchmark": { label: "Reference DOI or repository URL", ph: "e.g. https://github.com/... or 10.1103/..." },
      "resource": { label: "DOI, arXiv ID, or URL", ph: "e.g. arXiv:2501.00001 or https://..." },
      "general": { label: "Related link or reference", ph: "Optional DOI, arXiv ID, or URL" },
    };

    const syncRefField = () => {
      if (!topicEl || !refEl) return;
      const meta = REF_META[topicEl.value] || REF_META.general;
      if (refLabelEl) refLabelEl.textContent = meta.label;
      refEl.placeholder = meta.ph;
    };

    // Pre-fill from query string (?topic=..., ?title=..., ?from=...) or same-origin referrer
    const qp = new URLSearchParams(location.search);
    if (topicEl && qp.get("topic") && [...topicEl.options].some((o) => o.value === qp.get("topic"))) {
      topicEl.value = qp.get("topic");
    }
    if (titleEl && qp.get("title")) titleEl.value = qp.get("title").slice(0, 160);
    let sourcePage = qp.get("from") || "";
    if (sourcePage && !sourcePage.startsWith("/")) sourcePage = "/" + sourcePage;
    if (!sourcePage && document.referrer) {
      try {
        const u = new URL(document.referrer);
        if (u.origin === location.origin && u.pathname !== location.pathname) sourcePage = u.pathname;
      } catch (e) { /* ignore invalid referrer */ }
    }
    syncRefField();
    if (refEl && sourcePage && topicEl && topicEl.value === "update" && !refEl.value) {
      refEl.value = sourcePage;
    }
    if (topicEl) topicEl.addEventListener("change", syncRefField);

    const setFieldErr = (fieldName, msg) => {
      const errEl = cForm.querySelector(`[data-err="${fieldName}"]`);
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = !msg;
    };

    const showStatus = (text, isError) => {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle("is-error", Boolean(isError));
      status.hidden = !text;
    };

    const validate = () => {
      let firstBad = null;
      const checks = [
        [titleEl, "title", "Please enter a brief subject or title."],
        [emailEl, "email", "Please enter a valid email address."],
        [msgEl, "message", "Please enter your message or details."],
      ];
      for (const [el, key, errMsg] of checks) {
        if (!el) continue;
        const ok = el.value.trim().length > 0 && (el.type !== "email" || el.checkValidity());
        el.setAttribute("aria-invalid", String(!ok));
        setFieldErr(key, ok ? "" : errMsg);
        if (!ok && !firstBad) firstBad = el;
      }
      if (firstBad) {
        firstBad.focus();
        showStatus("Please fix the highlighted fields before sending.", true);
        if (confirmBox) confirmBox.hidden = true;
        return false;
      }
      showStatus("", false);
      return true;
    };

    const buildPayload = () => {
      const catLabel = topicEl ? topicEl.options[topicEl.selectedIndex].text : "Contribution";
      const title = titleEl.value.trim();
      const name = nameEl ? nameEl.value.trim() : "";
      const email = emailEl.value.trim();
      const ref = refEl ? refEl.value.trim() : "";
      const msg = msgEl.value.trim();
      const subject = `[QOC — ${catLabel}] ${title}`;
      const lines = [
        `Category: ${catLabel}`,
        name ? `From: ${name} <${email}>` : `From: ${email}`,
      ];
      if (ref) lines.push(`Reference: ${ref}`);
      if (sourcePage) lines.push(`Originating page: ${location.origin}${sourcePage}`);
      lines.push("", msg);
      return { subject, body: lines.join("\n") };
    };

    const copyFormatted = () => {
      if (!validate()) return;
      const { subject, body } = buildPayload();
      const full = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
      const done = () => showStatus(`Formatted message copied. Paste it into an email to ${recipient}.`, false);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(done, () => {
          showStatus(`Could not access clipboard. Please email ${recipient} directly.`, true);
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = full;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); }
        catch (e) { showStatus(`Clipboard unavailable. Please email ${recipient} directly.`, true); }
        document.body.removeChild(ta);
      }
    };

    for (const [el, key] of [[titleEl, "title"], [emailEl, "email"], [msgEl, "message"]]) {
      if (el) el.addEventListener("input", () => {
        el.removeAttribute("aria-invalid");
        setFieldErr(key, "");
      });
    }

    cForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;
      const { subject, body } = buildPayload();
      // RFC 6068: keep '@' unencoded in the addr-spec; encode only query parameters
      const href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = href;
      if (confirmBox) confirmBox.hidden = false;
      if (href.length > 1800) {
        showStatus("This message is long for some mail apps — click Copy formatted email if your mail client truncated it.", false);
      } else if (!confirmBox) {
        showStatus(`Opening your email client to send this message to ${recipient}.`, false);
      }
    });

    if (copyBtn) copyBtn.addEventListener("click", copyFormatted);
    if (confirmCopy) confirmCopy.addEventListener("click", copyFormatted);
  }

  /* ------------------------------------------------------------ reading progress hairline */
  const prog = document.querySelector("[data-reading-progress]");
  if (prog) {
    let ticking = false;
    const updateProg = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 40 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      prog.style.setProperty("--read-p", p.toFixed(4));
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(updateProg); }
    }, { passive: true });
    window.addEventListener("resize", updateProg, { passive: true });
    updateProg();
  }
})();
