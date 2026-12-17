/* QOC — site-wide behaviour. No dependencies. */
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
      teal: get("--brand-teal", "#169aa3"),
      cobalt: get("--brand-cobalt", "#2b78be"),
      copper: get("--brand-copper", "#d47c32"),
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
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [22, 154, 163];
  }

  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }

  function lerpRgb(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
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

  function setTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem("qoc-theme", theme); } catch (e) { /* storage unavailable */ }
    document.dispatchEvent(new CustomEvent("qoc:theme", { detail: theme }));
  }

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
  });
  prefersDark.addEventListener("change", () => {
    if (!root.dataset.theme) document.dispatchEvent(new CustomEvent("qoc:theme", { detail: currentTheme() }));
  });

  /* ------------------------------------------------------------ mobile nav */
  const navToggle = document.querySelector(".nav-toggle");
  if (navToggle) {
    const close = () => {
      document.body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    };
    navToggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 1080) close(); });
  }

  /* ------------------------------------------------------------ hero waves
     Drifting chirped Gaussian control-pulse envelopes, faint dashed envelope
     bounds, and subtle piecewise-constant GRAPE pulse silhouettes. */
  const canvas = document.querySelector(".hero-waves");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const packets = [
      { y: 0.19, amp: 24, sigma: 0.18, k: 0.036, chirp: 0.000045, speed: 0.009, phase: 0.0, x0: 0.18, color: "teal", pwc: false },
      { y: 0.44, amp: 32, sigma: 0.24, k: 0.025, chirp: -0.000032, speed: -0.007, phase: 1.3, x0: 0.72, color: "cobalt", pwc: true },
      { y: 0.69, amp: 22, sigma: 0.20, k: 0.031, chirp: 0.000038, speed: 0.008, phase: 2.2, x0: 0.36, color: "copper", pwc: false },
      { y: 0.87, amp: 15, sigma: 0.16, k: 0.042, chirp: 0.000020, speed: -0.010, phase: 0.6, x0: 0.84, color: "teal", pwc: true },
    ];
    let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now();
    let tok = readTokens();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time) => {
      const t = (time - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (w < 10 || h < 10) return;

      for (const p of packets) {
        const span = 1.65;
        const cx = ((((p.x0 + p.speed * t) % span) + span) % span - 0.325) * w;
        const cy = p.y * h;
        const sigma = Math.max(90, p.sigma * w);
        const col = tok[p.color] || tok.teal;

        // Horizontal fade gradient so pulses dissolve into the margins
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, rgba(col, 0));
        grad.addColorStop(0.14, rgba(col, 0.9));
        grad.addColorStop(0.86, rgba(col, 0.9));
        grad.addColorStop(1, rgba(col, 0));

        // Faint baseline reference
        ctx.save();
        ctx.strokeStyle = rgba(tok.lineStrong, tok.dark ? 0.28 : 0.36);
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();

        // Subtle piecewise-constant GRAPE pulse silhouette on selected channels
        if (p.pwc) {
          const step = Math.max(12, Math.round(w / 72));
          ctx.fillStyle = rgba(col, tok.dark ? 0.08 : 0.07);
          ctx.strokeStyle = rgba(col, tok.dark ? 0.16 : 0.14);
          ctx.lineWidth = 0.7;
          for (let x = 0; x < w; x += step) {
            const xm = x + step * 0.5;
            const dx = xm - cx;
            if (Math.abs(dx) > sigma * 2.2) continue;
            const env = Math.exp(-((dx / sigma) ** 2));
            const edgeFade = Math.min(1, xm / (w * 0.12), (w - xm) / (w * 0.12));
            const val = p.amp * env * edgeFade * Math.cos(p.k * 0.55 * dx + p.phase + t * 0.22);
            const ry = val >= 0 ? cy - val : cy;
            const rh = Math.abs(val);
            if (rh > 1.2) {
              ctx.fillRect(x + 1, ry, step - 2, rh);
              ctx.strokeRect(x + 1, ry, step - 2, rh);
            }
          }
        }

        // Faint dashed Gaussian envelope (±env)
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = rgba(col, tok.dark ? 0.24 : 0.22);
        ctx.lineWidth = 0.9;
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          let started = false;
          for (let x = Math.max(0, cx - sigma * 2.4); x <= Math.min(w, cx + sigma * 2.4); x += 4) {
            const dx = x - cx;
            const env = Math.exp(-((dx / sigma) ** 2));
            const y = cy + sign * p.amp * env;
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Chirped carrier wave packet
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2.5) {
          const dx = x - cx;
          const env = Math.exp(-((dx / sigma) ** 2));
          const arg = p.k * dx + p.chirp * dx * dx + p.phase + t * 0.55;
          const y = cy - p.amp * env * Math.cos(arg);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (!reducedMotion && visible) raf = requestAnimationFrame(draw);
    };

    const redrawOnce = () => { tok = readTokens(); draw(performance.now()); };
    resize();
    window.addEventListener("resize", () => { resize(); if (reducedMotion) redrawOnce(); });
    document.addEventListener("qoc:theme", () => { tok = readTokens(); if (reducedMotion || !visible) draw(performance.now()); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible && !reducedMotion) raf = requestAnimationFrame(draw);
      }).observe(canvas);
    }
    raf = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------ interactive Bloch sphere
     Genuine RK4 integration of r' = Omega(s) x r from |0> = (0, 0, 1) for three
     canonical optimal-control protocols: Shaped pi, DRAG pi/2, and Composite BB1. */
  const stage = document.querySelector("[data-bloch-stage]");
  if (stage) {
    const bCanvas = stage.querySelector(".bloch-canvas");
    const pCanvas = stage.querySelector(".pulse-canvas");
    const metricEl = stage.querySelector("[data-bloch-metric]");
    const tabs = [...stage.querySelectorAll('[role="tab"][data-proto]')];

    if (bCanvas && pCanvas && bCanvas.getContext && pCanvas.getContext) {
      const bCtx = bCanvas.getContext("2d");
      const pCtx = pCanvas.getContext("2d");
      const STEPS = 360;
      const PHI1 = Math.acos(-0.25); // Wimperis BB1: arccos(-1/4) ≈ 104.48°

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
          maxU = Math.max(maxU, Math.abs(w4[0]), Math.abs(w4[1]));
        }
        return { traj, ctrl, maxU };
      }

      // 2D coordinate pattern search to calibrate pulse amplitude & detuning to F = 1.000
      function calibrate2D(makeOmega, target, p0, p1, s0, s1) {
        const loss = (a, b) => {
          const { traj } = integrate(makeOmega(a, b), 180);
          const rf = traj[traj.length - 1];
          return 1 - (rf[0] * target[0] + rf[1] * target[1] + rf[2] * target[2]);
        };
        let a = p0, b = p1, best = loss(a, b);
        for (let iter = 0; iter < 18 && best > 1e-10; iter++) {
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

        // 0: Shaped pi inversion |0> -> |1> (smooth Hann I + asymmetric Q + tiny detuning)
        const shapedTarget = [0, 0, -1];
        const makeShaped = (A, d) => (s) => {
          const w = hann(s);
          const ux = A * w * Math.cos(0.95 * Math.sin(2 * Math.PI * s));
          const uy = A * 0.58 * w * Math.sin(2 * Math.PI * s);
          return [ux, uy, d * w];
        };
        const [sA, sD] = calibrate2D(makeShaped, shapedTarget, 2.25 * Math.PI, 0.2, 0.45, 0.45);
        const shaped = integrate(makeShaped(sA, sD), STEPS);

        // 1: DRAG pi/2 |0> -> |+> (Hann Y + derivative X quadrature + Stark detuning shift)
        const dragTarget = [1, 0, 0];
        const makeDrag = (A, d) => (s) => {
          const w = hann(s);
          const dw = Math.PI * Math.sin(2 * Math.PI * s);
          const beta = 0.24;
          return [-beta * A * dw, A * w, d * w];
        };
        const [dA, dD] = calibrate2D(makeDrag, dragTarget, Math.PI, -0.4, 0.4, 0.6);
        const drag = integrate(makeDrag(dA, dD), STEPS);

        // 2: Composite BB1 (Wimperis 1994) |0> -> |1> using 5 Hann-windowed sub-pulses
        // (pi/2)_0 · (pi)_{phi1} · (2pi)_{3 phi1} · (pi)_{phi1} · (pi/2)_0
        const bb1Segs = [
          { len: 0.1, area: 0.5 * Math.PI, phi: 0 },
          { len: 0.2, area: Math.PI, phi: PHI1 },
          { len: 0.4, area: 2 * Math.PI, phi: 3 * PHI1 },
          { len: 0.2, area: Math.PI, phi: PHI1 },
          { len: 0.1, area: 0.5 * Math.PI, phi: 0 },
        ];
        const bb1Target = [0, 0, -1];
        const bb1Omega = (s) => {
          let acc = 0;
          for (const seg of bb1Segs) {
            if (s <= acc + seg.len + 1e-12) {
              const u = (s - acc) / seg.len;
              // integral of 2 * sin^2(pi u) on [0, 1] is 1
              const amp = (2 * seg.area / seg.len) * hann(u);
              return [amp * Math.cos(seg.phi), amp * Math.sin(seg.phi), 0];
            }
            acc += seg.len;
          }
          return [0, 0, 0];
        };
        const bb1 = integrate(bb1Omega, STEPS);

        return [
          { name: "Shaped π", target: shapedTarget, targetLabel: "|1⟩", duration: 4.8, ...shaped },
          { name: "DRAG π/2", target: dragTarget, targetLabel: "|+⟩", duration: 4.4, ...drag },
          { name: "Composite BB1", target: bb1Target, targetLabel: "|1⟩", duration: 6.2, ...bb1 },
        ];
      }

      const protos = buildProtocols();
      let active = 0;
      let tok = readTokens();
      let bw = 0, bh = 0, pw = 0, ph = 0;
      let yaw = -0.62, pitch = 0.36;
      let targetYaw = yaw, targetPitch = pitch;
      let dragging = false, dragX = 0, dragY = 0;
      let visible = true, raf = 0;
      let phaseStart = performance.now();
      let autoAdvance = !reducedMotion;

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

      function selectProto(idx, userTriggered) {
        active = ((idx % protos.length) + protos.length) % protos.length;
        tabs.forEach((btn) => btn.setAttribute("aria-selected", String(Number(btn.dataset.proto) === active)));
        phaseStart = performance.now();
        if (userTriggered) autoAdvance = false;
        if (reducedMotion) render(performance.now());
      }

      tabs.forEach((btn) => {
        btn.addEventListener("click", () => selectProto(Number(btn.dataset.proto), true));
      });

      // Gentle cursor parallax + click-drag orbit on the Bloch sphere
      bCanvas.addEventListener("pointerdown", (e) => {
        dragging = true; dragX = e.clientX; dragY = e.clientY;
        bCanvas.setPointerCapture(e.pointerId);
      });
      bCanvas.addEventListener("pointermove", (e) => {
        if (dragging) {
          targetYaw += (e.clientX - dragX) * 0.008;
          targetPitch = Math.max(-0.95, Math.min(0.95, targetPitch + (e.clientY - dragY) * 0.008));
          dragX = e.clientX; dragY = e.clientY;
          if (reducedMotion) { yaw = targetYaw; pitch = targetPitch; render(performance.now()); }
        } else {
          const rect = bCanvas.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          targetYaw = -0.62 + nx * 0.16;
          targetPitch = 0.36 + ny * 0.10;
        }
      });
      const endDrag = () => { dragging = false; };
      bCanvas.addEventListener("pointerup", endDrag);
      bCanvas.addEventListener("pointercancel", endDrag);
      bCanvas.addEventListener("pointerleave", () => {
        dragging = false;
        targetYaw = -0.62; targetPitch = 0.36;
      });

      function project(v, cx, cy, R, cyw, syw, cpt, spt) {
        // Rotate around z by yaw, then tilt around horizontal axis by pitch
        const x1 = v[0] * cyw - v[1] * syw;
        const y1 = v[0] * syw + v[1] * cyw;
        const z1 = v[2];
        const y2 = y1 * cpt - z1 * spt; // depth (+ toward viewer)
        const z2 = y1 * spt + z1 * cpt; // up
        return { x: cx + x1 * R, y: cy - z2 * R, z: y2 };
      }

      function drawCircle(cx, cy, R, cyw, syw, cpt, spt, ptFn, strokeFront, strokeBack, lw) {
        const N = 96;
        let prev = project(ptFn(0), cx, cy, R, cyw, syw, cpt, spt);
        bCtx.lineWidth = lw;
        for (let i = 1; i <= N; i++) {
          const cur = project(ptFn((i / N) * Math.PI * 2), cx, cy, R, cyw, syw, cpt, spt);
          const front = (prev.z + cur.z) >= 0;
          bCtx.strokeStyle = front ? strokeFront : strokeBack;
          bCtx.setLineDash(front ? [] : [3, 4]);
          bCtx.beginPath();
          bCtx.moveTo(prev.x, prev.y);
          bCtx.lineTo(cur.x, cur.y);
          bCtx.stroke();
          prev = cur;
        }
        bCtx.setLineDash([]);
      }

      function drawPulse(proto, frac) {
        pCtx.clearRect(0, 0, pw, ph);
        if (pw < 20 || ph < 10) return;
        const padL = 28, padR = 10, padY = 6;
        const iw = pw - padL - padR;
        const mid = ph * 0.5;
        const scaleY = (ph * 0.5 - padY) / proto.maxU;
        const sx = (s) => padL + s * iw;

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
        pCtx.fillStyle = rgba(tok.teal, tok.dark ? 0.16 : 0.13);
        for (let i = 0; i < bars; i++) {
          const idx = Math.round(((i + 0.5) / bars) * STEPS);
          const vx = proto.ctrl[idx][0] * scaleY;
          pCtx.fillRect(padL + i * barW + 0.6, vx >= 0 ? mid - vx : mid, Math.max(1, barW - 1.2), Math.abs(vx));
        }

        // u_x (teal) and u_y (copper) full ghost curves + active progress
        const drawTrace = (comp, color, alphaFull, alphaActive) => {
          pCtx.lineWidth = 1.15;
          pCtx.strokeStyle = rgba(color, alphaFull);
          pCtx.beginPath();
          for (let i = 0; i <= STEPS; i += 2) {
            const x = sx(i / STEPS), y = mid - proto.ctrl[i][comp] * scaleY;
            i === 0 ? pCtx.moveTo(x, y) : pCtx.lineTo(x, y);
          }
          pCtx.stroke();

          const end = Math.round(frac * STEPS);
          pCtx.lineWidth = 1.85;
          pCtx.strokeStyle = rgba(color, alphaActive);
          pCtx.beginPath();
          for (let i = 0; i <= end; i++) {
            const x = sx(i / STEPS), y = mid - proto.ctrl[i][comp] * scaleY;
            i === 0 ? pCtx.moveTo(x, y) : pCtx.lineTo(x, y);
          }
          pCtx.stroke();
        };

        drawTrace(1, tok.copper, 0.30, 0.92);
        drawTrace(0, tok.teal, 0.32, 0.96);

        // Moving time cursor
        const cx = sx(frac);
        pCtx.strokeStyle = rgba(tok.ink, 0.48);
        pCtx.lineWidth = 1;
        pCtx.beginPath();
        pCtx.moveTo(cx, 3);
        pCtx.lineTo(cx, ph - 3);
        pCtx.stroke();

        // Compact legend labels on left margin
        pCtx.font = "500 10px 'JetBrains Mono', ui-monospace, monospace";
        pCtx.textAlign = "right";
        pCtx.textBaseline = "middle";
        pCtx.fillStyle = tok.teal;
        pCtx.fillText("uₓ", padL - 6, mid - 10);
        pCtx.fillStyle = tok.copper;
        pCtx.fillText("uᵧ", padL - 6, mid + 10);
      }

      function render(now) {
        const proto = protos[active];
        const hold = 1.5;
        let frac = 1;
        if (!reducedMotion) {
          const elapsed = (now - phaseStart) / 1000;
          if (elapsed < proto.duration) {
            frac = elapsed / proto.duration;
          } else if (elapsed < proto.duration + hold) {
            frac = 1;
          } else if (autoAdvance) {
            selectProto(active + 1, false);
            frac = 0;
          } else {
            phaseStart = now;
            frac = 0;
          }
        }

        // Smooth camera damping + subtle idle drift
        const drift = (!reducedMotion && !dragging) ? Math.sin(now * 0.00028) * 0.08 : 0;
        yaw += (targetYaw + drift - yaw) * 0.08;
        pitch += (targetPitch - pitch) * 0.08;

        const curProto = protos[active];
        bCtx.clearRect(0, 0, bw, bh);
        if (bw >= 40 && bh >= 40) {
          const cx = bw * 0.5;
          const cy = bh * 0.5;
          const R = Math.min(bw, bh) * 0.39;
          const cyw = Math.cos(yaw), syw = Math.sin(yaw);
          const cpt = Math.cos(pitch), spt = Math.sin(pitch);

          // Soft ambient shading inside the sphere
          const sphGrad = bCtx.createRadialGradient(cx - R * 0.28, cy - R * 0.32, R * 0.08, cx, cy, R);
          if (tok.dark) {
            sphGrad.addColorStop(0, "rgba(56,182,188,0.10)");
            sphGrad.addColorStop(0.65, "rgba(43,120,190,0.04)");
            sphGrad.addColorStop(1, "rgba(0,0,0,0.14)");
          } else {
            sphGrad.addColorStop(0, "rgba(255,255,255,0.62)");
            sphGrad.addColorStop(0.7, "rgba(22,154,163,0.04)");
            sphGrad.addColorStop(1, "rgba(17,24,32,0.05)");
          }
          bCtx.fillStyle = sphGrad;
          bCtx.beginPath();
          bCtx.arc(cx, cy, R, 0, Math.PI * 2);
          bCtx.fill();

          // Equator & two orthogonal meridians
          const fCol = rgba(tok.lineStrong, tok.dark ? 0.65 : 0.72);
          const bCol = rgba(tok.lineStrong, tok.dark ? 0.28 : 0.38);
          drawCircle(cx, cy, R, cyw, syw, cpt, spt, (a) => [Math.cos(a), Math.sin(a), 0], fCol, bCol, 1.05);
          drawCircle(cx, cy, R, cyw, syw, cpt, spt, (a) => [Math.cos(a), 0, Math.sin(a)], rgba(tok.lineStrong, 0.42), rgba(tok.lineStrong, 0.20), 0.85);
          drawCircle(cx, cy, R, cyw, syw, cpt, spt, (a) => [0, Math.cos(a), Math.sin(a)], rgba(tok.lineStrong, 0.42), rgba(tok.lineStrong, 0.20), 0.85);

          // Outer silhouette ring
          bCtx.strokeStyle = rgba(tok.lineStrong, tok.dark ? 0.85 : 0.9);
          bCtx.lineWidth = 1.2;
          bCtx.beginPath();
          bCtx.arc(cx, cy, R, 0, Math.PI * 2);
          bCtx.stroke();

          // Faint Cartesian axes
          bCtx.strokeStyle = rgba(tok.ink3, 0.28);
          bCtx.lineWidth = 0.85;
          for (const axis of [[[-1, 0, 0], [1, 0, 0]], [[0, -1, 0], [0, 1, 0]], [[0, 0, -1], [0, 0, 1]]]) {
            const p0 = project(axis[0], cx, cy, R, cyw, syw, cpt, spt);
            const p1 = project(axis[1], cx, cy, R, cyw, syw, cpt, spt);
            bCtx.beginPath(); bCtx.moveTo(p0.x, p0.y); bCtx.lineTo(p1.x, p1.y); bCtx.stroke();
          }

          // Faint full trajectory preview & equatorial shadow of the active path
          const endIdx = Math.round(frac * STEPS);
          bCtx.strokeStyle = rgba(tok.ink3, tok.dark ? 0.16 : 0.14);
          bCtx.lineWidth = 1.0;
          bCtx.beginPath();
          for (let i = 0; i <= STEPS; i += 2) {
            const pt = project(curProto.traj[i], cx, cy, R, cyw, syw, cpt, spt);
            i === 0 ? bCtx.moveTo(pt.x, pt.y) : bCtx.lineTo(pt.x, pt.y);
          }
          bCtx.stroke();

          // Equatorial projection shadow
          bCtx.strokeStyle = rgba(tok.cobalt, tok.dark ? 0.20 : 0.14);
          bCtx.lineWidth = 1.0;
          bCtx.beginPath();
          for (let i = 0; i <= endIdx; i += 2) {
            const rv = curProto.traj[i];
            const pt = project([rv[0], rv[1], 0], cx, cy, R, cyw, syw, cpt, spt);
            i === 0 ? bCtx.moveTo(pt.x, pt.y) : bCtx.lineTo(pt.x, pt.y);
          }
          bCtx.stroke();

          // Color-graded active trajectory ribbon (teal -> cobalt -> copper)
          const cTeal = hexToRgb(tok.teal);
          const cCobalt = hexToRgb(tok.cobalt);
          const cCopper = hexToRgb(tok.copper);
          bCtx.lineCap = "round";
          for (let i = 1; i <= endIdx; i++) {
            const u = i / STEPS;
            const rgb = u < 0.5 ? lerpRgb(cTeal, cCobalt, u * 2) : lerpRgb(cCobalt, cCopper, (u - 0.5) * 2);
            const p0 = project(curProto.traj[i - 1], cx, cy, R, cyw, syw, cpt, spt);
            const p1 = project(curProto.traj[i], cx, cy, R, cyw, syw, cpt, spt);
            const front = (p0.z + p1.z) >= 0;
            bCtx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${front ? 0.96 : 0.42})`;
            bCtx.lineWidth = front ? 2.6 : 1.7;
            bCtx.beginPath();
            bCtx.moveTo(p0.x, p0.y);
            bCtx.lineTo(p1.x, p1.y);
            bCtx.stroke();
          }

          // Target ring
          const tp = project(curProto.target, cx, cy, R, cyw, syw, cpt, spt);
          bCtx.strokeStyle = tok.copper;
          bCtx.lineWidth = 1.8;
          bCtx.beginPath();
          bCtx.arc(tp.x, tp.y, 7.5, 0, Math.PI * 2);
          bCtx.stroke();
          bCtx.fillStyle = rgba(tok.copper, 0.22);
          bCtx.fill();

          // Initial state dot |0>
          const sp0 = project([0, 0, 1], cx, cy, R, cyw, syw, cpt, spt);
          bCtx.fillStyle = tok.teal;
          bCtx.beginPath();
          bCtx.arc(sp0.x, sp0.y, 3.6, 0, Math.PI * 2);
          bCtx.fill();

          // Current Bloch vector r(t)
          const rCur = curProto.traj[endIdx];
          const rp = project(rCur, cx, cy, R, cyw, syw, cpt, spt);
          const orig = { x: cx, y: cy };
          bCtx.strokeStyle = tok.ink;
          bCtx.lineWidth = 2.0;
          bCtx.beginPath();
          bCtx.moveTo(orig.x, orig.y);
          bCtx.lineTo(rp.x, rp.y);
          bCtx.stroke();

          // Vector tip marker
          bCtx.fillStyle = tok.bgElev;
          bCtx.strokeStyle = tok.ink;
          bCtx.lineWidth = 2.2;
          bCtx.beginPath();
          bCtx.arc(rp.x, rp.y, 5.2, 0, Math.PI * 2);
          bCtx.fill();
          bCtx.stroke();

          // Crisp basis labels
          bCtx.font = "500 12px 'JetBrains Mono', ui-monospace, monospace";
          bCtx.textAlign = "center";
          bCtx.textBaseline = "middle";
          const drawLabel = (text, vec, color) => {
            const lp = project(vec, cx, cy, R, cyw, syw, cpt, spt);
            bCtx.fillStyle = color;
            bCtx.fillText(text, lp.x, lp.y);
          };
          drawLabel("|0⟩", [0, 0, 1.16], tok.ink2);
          drawLabel("|1⟩", [0, 0, -1.16], tok.ink2);
          drawLabel("|+⟩", [1.18, 0, 0], tok.ink3);
          drawLabel("|+i⟩", [0, 1.20, 0], tok.ink3);

          // Live fidelity readout
          if (metricEl) {
            const fid = Math.max(0, Math.min(1, 0.5 * (1 + rCur[0] * curProto.target[0] + rCur[1] * curProto.target[1] + rCur[2] * curProto.target[2])));
            metricEl.textContent = `|0⟩ → ${curProto.targetLabel} · ℱ ${fid.toFixed(3)}`;
          }
        }

        drawPulse(curProto, frac);
        if (!reducedMotion && visible) raf = requestAnimationFrame(render);
      }

      resize();
      window.addEventListener("resize", () => { resize(); if (reducedMotion) render(performance.now()); });
      document.addEventListener("qoc:theme", () => { tok = readTokens(); if (reducedMotion || !visible) render(performance.now()); });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          cancelAnimationFrame(raf);
          if (visible && !reducedMotion) raf = requestAnimationFrame(render);
        }).observe(stage);
      }
      raf = requestAnimationFrame(render);
    }
  }

  /* ------------------------------------------------------------ papers-per-year chart tooltip */
  document.querySelectorAll("[data-chart]").forEach((fig) => {
    const svg = fig.querySelector("svg");
    const tip = fig.querySelector(".chart-tip");
    const wrap = fig.querySelector(".chart-wrap");
    const fmt = (n) => Number(n).toLocaleString("en-US");
    const show = (bar) => {
      const d = bar.dataset;
      svg.classList.add("has-hover");
      svg.querySelectorAll(".bar").forEach((b) => b.classList.toggle("is-hover", b === bar));
      let html = `<strong>${fmt(d.count)} papers</strong>${d.year}`;
      if (d.partial === "true") {
        html = `<strong>${fmt(d.count)} papers so far</strong>${d.year}, to date`;
        if (d.prevYtd) html += `<br>Same period of ${d.prevYear}: ${fmt(d.prevYtd)}`;
      }
      tip.innerHTML = html;
      tip.hidden = false;
      const br = (bar.querySelector("path") || bar.querySelector(".hit")).getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      let x = br.left - wr.left + br.width / 2 - tip.offsetWidth / 2;
      x = Math.max(0, Math.min(wr.width - tip.offsetWidth, x));
      const y = Math.max(0, br.top - wr.top - tip.offsetHeight - 28);   // clear of the value label on the cap
      tip.style.transform = `translate(${x}px, ${y}px)`;
    };
    const hide = () => {
      tip.hidden = true;
      svg.classList.remove("has-hover");
      svg.querySelectorAll(".bar").forEach((b) => b.classList.remove("is-hover"));
    };
    fig.querySelectorAll("[data-chart-bar]").forEach((bar) => {
      bar.addEventListener("mouseenter", () => show(bar));
      bar.addEventListener("focus", () => show(bar));
      bar.addEventListener("mouseleave", hide);
      bar.addEventListener("blur", hide);
    });
  });

  /* ------------------------------------------------------------ piecewise-constant pulse plot */
  const SVG_NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs, text) => {
    const node = document.createElementNS(SVG_NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text) node.textContent = text;
    return node;
  };

  document.querySelectorAll("svg[data-pwc]").forEach((svg) => {
    const x0 = 34, x1 = 396, yMid = 98, amp = 76, n = 24;
    // smooth target shape: a sine envelope times a slow carrier
    const u = (s) => Math.sin(Math.PI * s) ** 1.5 * Math.cos(2.5 * Math.PI * (s - 0.45));
    const sx = (s) => x0 + s * (x1 - x0);
    const sy = (v) => yMid - amp * v;

    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n;
      const v = u(s);
      const y = sy(v);
      svg.appendChild(el("rect", {
        class: "bar",
        x: sx(i / n).toFixed(2), width: ((x1 - x0) / n).toFixed(2),
        y: Math.min(y, yMid).toFixed(2), height: Math.abs(y - yMid).toFixed(2),
      }));
    }
    let d = "";
    for (let j = 0; j <= 200; j++) {
      const s = j / 200;
      d += (j ? "L" : "M") + sx(s).toFixed(2) + " " + sy(u(s)).toFixed(2);
    }
    svg.appendChild(el("path", { class: "env", d }));
    svg.appendChild(el("line", { class: "axis", x1: x0, x2: x1 + 8, y1: yMid, y2: yMid }));
    svg.appendChild(el("line", { class: "axis", x1: x0, x2: x0, y1: 10, y2: 140 }));
    svg.appendChild(el("text", { x: x0 - 6, y: 22, "text-anchor": "end" }, "u"));
    svg.appendChild(el("text", { x: x0 - 6, y: yMid + 4, "text-anchor": "end" }, "0"));
    svg.appendChild(el("text", { x: x1 + 12, y: yMid + 4 }, "t"));
    svg.appendChild(el("text", { x: x1, y: yMid + 20, "text-anchor": "middle" }, "T"));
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
})();
