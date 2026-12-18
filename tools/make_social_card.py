"""Generate the social card (the preview image shown when a page is shared): static/img/social-card.png.

The card is a 1200x630 asymmetric archival composition matching the live hero:
wordmark, tagline, subtitle, and live repo metrics on the left; a right-handed
perspective Bloch sphere with an exact RK4-integrated Shaped-pi trajectory and
pulse strip on the right. Rendered to PNG by headless Chrome or Edge.

Run:  python tools/make_social_card.py [--browser PATH]
"""
from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "static" / "img" / "social-card.png"
W, H = 1200, 630
BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "google-chrome", "chromium", "chromium-browser", "microsoft-edge",
]

# Chroma-preserving 4-stop optical arc matching tools/make_logo.py & main.css
ARC_STOPS = [
    (0.00, (0x14, 0x96, 0x9E)),  # teal
    (0.38, (0x2D, 0x9A, 0x72)),  # jade
    (0.70, (0xC8, 0x90, 0x30)),  # amber
    (1.00, (0xC9, 0x66, 0x28)),  # copper
]


def lerp_arc(t: float) -> str:
    t = max(0.0, min(1.0, t))
    for i in range(len(ARC_STOPS) - 1):
        t0, c0 = ARC_STOPS[i]
        t1, c1 = ARC_STOPS[i + 1]
        if t <= t1:
            u = (t - t0) / max(1e-9, t1 - t0)
            r = round(c0[0] + (c1[0] - c0[0]) * u)
            g = round(c0[1] + (c1[1] - c0[1]) * u)
            b = round(c0[2] + (c1[2] - c0[2]) * u)
            return f"#{r:02x}{g:02x}{b:02x}"
    c = ARC_STOPS[-1][1]
    return f"#{c[0]:02x}{c[1]:02x}{c[2]:02x}"


def _cross(a: tuple[float, float, float], b: tuple[float, float, float]) -> tuple[float, float, float]:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def _hann(s: float) -> float:
    if s <= 0.0 or s >= 1.0:
        return 0.0
    v = math.sin(math.pi * s)
    return v * v


def _integrate_shaped(A: float, d: float, steps: int = 360):
    def omega(s: float) -> tuple[float, float, float]:
        w = _hann(s)
        # 90-deg carrier phase puts the inversion arc cleanly across the front (+x/+y) hemisphere
        ux = -A * 0.58 * w * math.sin(2.0 * math.pi * s)
        uy = A * w * math.cos(0.95 * math.sin(2.0 * math.pi * s))
        return (ux, uy, d * w)

    ds = 1.0 / steps
    r = (0.0, 0.0, 1.0)
    traj = [r]
    ctrl = [omega(0.0)]
    for i in range(steps):
        s = i * ds
        k1 = _cross(omega(s), r)
        w2 = omega(s + 0.5 * ds)
        k2 = _cross(w2, (r[0] + 0.5 * ds * k1[0], r[1] + 0.5 * ds * k1[1], r[2] + 0.5 * ds * k1[2]))
        k3 = _cross(w2, (r[0] + 0.5 * ds * k2[0], r[1] + 0.5 * ds * k2[1], r[2] + 0.5 * ds * k2[2]))
        w4 = omega(s + ds)
        k4 = _cross(w4, (r[0] + ds * k3[0], r[1] + ds * k3[1], r[2] + ds * k3[2]))
        rx = r[0] + (ds / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0])
        ry = r[1] + (ds / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1])
        rz = r[2] + (ds / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2])
        n = math.sqrt(rx * rx + ry * ry + rz * rz) or 1.0
        r = (rx / n, ry / n, rz / n)
        traj.append(r)
        ctrl.append(w4)
    return traj, ctrl


def _calibrate_shaped():
    def loss(a: float, b: float) -> float:
        traj, _ = _integrate_shaped(a, b, 180)
        return 1.0 + traj[-1][2]  # target = (0, 0, -1)

    a, b = 2.25 * math.pi, 0.2
    sa, sb = 0.45, 0.45
    best = loss(a, b)
    for _ in range(24):
        if best <= 1e-12:
            break
        improved = False
        for da, db in ((sa, 0.0), (-sa, 0.0), (0.0, sb), (0.0, -sb)):
            v = loss(a + da, b + db)
            if v < best:
                best, a, b, improved = v, a + da, b + db, True
        if not improved:
            sa *= 0.45
            sb *= 0.45
    return _integrate_shaped(a, b, 360)


def build_bloch_svg() -> str:
    """Render a right-handed perspective Bloch sphere + pulse strip matching static/js/main.js."""
    traj, ctrl = _calibrate_shaped()
    yaw, pitch = -2.20, 0.36
    cyw, syw = math.cos(yaw), math.sin(yaw)
    cpt, spt = math.cos(pitch), math.sin(pitch)
    cam_d = 4.2
    horizon = 1.0 / cam_d
    sil_scale = cam_d / math.sqrt(cam_d * cam_d - 1.0)

    vw, vh = 410, 444
    cx, cy, R = 205.0, 174.0, 121.0

    def proj(v: tuple[float, float, float]) -> tuple[float, float, float, float]:
        x1 = v[0] * cyw - v[1] * syw
        y1 = v[0] * syw + v[1] * cyw
        z1 = v[2]
        y2 = y1 * cpt - z1 * spt
        z2 = y1 * spt + z1 * cpt
        depth = -y2
        s = cam_d / (cam_d - depth)
        return (cx + x1 * R * s, cy - z2 * R * s, depth, s)

    def circle_half_path(pt_fn, front: bool, n: int = 120) -> str:
        parts: list[str] = []
        prev = proj(pt_fn(0.0))
        pen = False
        for i in range(1, n + 1):
            cur = proj(pt_fn(2.0 * math.pi * i / n))
            is_front = 0.5 * (prev[2] + cur[2]) >= horizon
            if is_front == front:
                if not pen:
                    parts.append(f"M{prev[0]:.1f},{prev[1]:.1f}")
                    pen = True
                parts.append(f"L{cur[0]:.1f},{cur[1]:.1f}")
            else:
                pen = False
            prev = cur
        return "".join(parts)

    eq_fn = lambda a: (math.cos(a), math.sin(a), 0.0)
    m1_fn = lambda a: (math.cos(a), 0.0, math.sin(a))
    m2_fn = lambda a: (0.0, math.cos(a), math.sin(a))

    eq_poly = " ".join(
        f"{proj(eq_fn(2.0 * math.pi * i / 96))[0]:.1f},{proj(eq_fn(2.0 * math.pi * i / 96))[1]:.1f}"
        for i in range(96)
    )

    # Split full trajectory into 24 chroma-preserving ribbon buckets (back & front)
    buckets = 24
    back_paths: list[str] = []
    front_paths: list[str] = []
    steps = len(traj) - 1
    for b in range(buckets):
        i0 = int(b * steps / buckets)
        i1 = int((b + 1) * steps / buckets)
        col = lerp_arc((b + 0.5) / buckets)
        seg_back: list[str] = []
        seg_front: list[str] = []
        pen_b = pen_f = False
        p_prev = proj(traj[i0])
        for i in range(i0 + 1, i1 + 1):
            p_cur = proj(traj[i])
            if 0.5 * (p_prev[2] + p_cur[2]) >= horizon:
                if not pen_f:
                    seg_front.append(f"M{p_prev[0]:.1f},{p_prev[1]:.1f}")
                    pen_f = True
                seg_front.append(f"L{p_cur[0]:.1f},{p_cur[1]:.1f}")
                pen_b = False
            else:
                if not pen_b:
                    seg_back.append(f"M{p_prev[0]:.1f},{p_prev[1]:.1f}")
                    pen_b = True
                seg_back.append(f"L{p_cur[0]:.1f},{p_cur[1]:.1f}")
                pen_f = False
            p_prev = p_cur
        if seg_back:
            back_paths.append(
                f'<path d="{"".join(seg_back)}" fill="none" stroke="{col}" '
                f'stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>'
            )
        if seg_front:
            front_paths.append(
                f'<path d="{"".join(seg_front)}" fill="none" stroke="{col}" '
                f'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.96"/>'
            )

    # State snapshot at s = 0.72 so Bloch vector + equatorial drop-line look dynamic and legible
    snap_idx = int(0.72 * steps)
    r_now = traj[snap_idx]
    f_final = 0.5 * (1.0 - traj[-1][2])
    p_orig = proj((0.0, 0.0, 0.0))
    p_tip = proj(r_now)
    p_eq = proj((r_now[0], r_now[1], 0.0))
    p_start = proj((0.0, 0.0, 1.0))
    p_targ = proj((0.0, 0.0, -1.0))

    # 3D arrowhead on Bloch vector
    dx, dy = p_tip[0] - p_orig[0], p_tip[1] - p_orig[1]
    alen = math.hypot(dx, dy) or 1.0
    ux, uy = dx / alen, dy / alen
    ah, aw = 9.0, 4.2
    a1 = (p_tip[0] - ux * ah + uy * aw, p_tip[1] - uy * ah - ux * aw)
    a2 = (p_tip[0] - ux * ah - uy * aw, p_tip[1] - uy * ah + ux * aw)

    # Coordinate axes
    axis_lines = []
    for v0, v1 in (
        ((-1.0, 0.0, 0.0), (1.0, 0.0, 0.0)),
        ((0.0, -1.0, 0.0), (0.0, 1.0, 0.0)),
        ((0.0, 0.0, -1.0), (0.0, 0.0, 1.0)),
    ):
        a, b = proj(v0), proj(v1)
        axis_lines.append(
            f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
            f'stroke="rgba(17,24,32,0.12)" stroke-width="1"/>'
        )

    # Basis state labels positioned cleanly outside the silhouette rim
    labels_svg = []
    for txt, vec in (
        ("|0⟩", (0.0, 0.0, 1.24)),
        ("|1⟩", (0.0, 0.0, -1.28)),
        ("|+⟩", (1.42, 0.0, 0.0)),
        ("|+i⟩", (0.0, 1.32, 0.0)),
    ):
        pt = proj(vec)
        labels_svg.append(
            f'<text x="{pt[0]:.1f}" y="{pt[1]:.1f}" text-anchor="middle" dominant-baseline="central" '
            f'font-family="JetBrains Mono, STIX Two Math, DejaVu Sans Mono, monospace" font-size="11.5" font-weight="500" '
            f'fill="#33404d">{txt}</text>'
        )

    # Control pulse strip at bottom of SVG (y: 356..424)
    px0, px1 = 22.0, vw - 22.0
    py_mid, py_amp = 392.0, 21.0
    max_u = max(max(abs(c[0]), abs(c[1]), abs(c[2])) for c in ctrl) or 1.0
    pw = px1 - px0

    def pulse_path(comp: int) -> str:
        pts = []
        for i in range(0, len(ctrl), 3):
            x = px0 + (i / steps) * pw
            y = py_mid - (ctrl[i][comp] / max_u) * py_amp
            pts.append(f"{'M' if i == 0 else 'L'}{x:.1f},{y:.1f}")
        return "".join(pts)

    snap_x = px0 + (snap_idx / steps) * pw
    sil_r = R * sil_scale

    return f"""<svg viewBox="0 0 {vw} {vh}" width="{vw}" height="{vh}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sc-sphere" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="62%" stop-color="#14969e" stop-opacity="0.045"/>
      <stop offset="100%" stop-color="#111820" stop-opacity="0.065"/>
    </radialGradient>
    <radialGradient id="sc-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c96628" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#c96628" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Sphere body & subtle equatorial plane -->
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{sil_r:.1f}" fill="url(#sc-sphere)"/>
  <polygon points="{eq_poly}" fill="rgba(20,150,158,0.04)"/>

  <!-- Back hemispheres & axes -->
  <path d="{circle_half_path(eq_fn, False)}" fill="none" stroke="rgba(17,24,32,0.14)" stroke-width="1" stroke-dasharray="2.5 4"/>
  <path d="{circle_half_path(m1_fn, False)}" fill="none" stroke="rgba(17,24,32,0.08)" stroke-width="0.9" stroke-dasharray="2.5 4"/>
  <path d="{circle_half_path(m2_fn, False)}" fill="none" stroke="rgba(17,24,32,0.08)" stroke-width="0.9" stroke-dasharray="2.5 4"/>
  {''.join(axis_lines)}

  <!-- Back trajectory ribbon -->
  {''.join(back_paths)}

  <!-- Front hemispheres & outer rim -->
  <path d="{circle_half_path(eq_fn, True)}" fill="none" stroke="rgba(17,24,32,0.22)" stroke-width="1.15"/>
  <path d="{circle_half_path(m1_fn, True)}" fill="none" stroke="rgba(17,24,32,0.11)" stroke-width="0.9"/>
  <path d="{circle_half_path(m2_fn, True)}" fill="none" stroke="rgba(17,24,32,0.11)" stroke-width="0.9"/>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="{sil_r:.1f}" fill="none" stroke="rgba(17,24,32,0.24)" stroke-width="1.2"/>

  <!-- Start |0> and target |1> markers -->
  <circle cx="{p_start[0]:.1f}" cy="{p_start[1]:.1f}" r="3.4" fill="#14969e"/>
  <circle cx="{p_targ[0]:.1f}" cy="{p_targ[1]:.1f}" r="6.6" fill="none" stroke="#c96628" stroke-width="1.6"/>
  <circle cx="{p_targ[0]:.1f}" cy="{p_targ[1]:.1f}" r="2.2" fill="#c96628"/>

  <!-- Front trajectory ribbon -->
  {''.join(front_paths)}

  <!-- Equatorial projection drop-line -->
  <line x1="{p_orig[0]:.1f}" y1="{p_orig[1]:.1f}" x2="{p_eq[0]:.1f}" y2="{p_eq[1]:.1f}" stroke="rgba(17,24,32,0.16)" stroke-width="1" stroke-dasharray="2 3"/>
  <line x1="{p_tip[0]:.1f}" y1="{p_tip[1]:.1f}" x2="{p_eq[0]:.1f}" y2="{p_eq[1]:.1f}" stroke="rgba(201,102,40,0.34)" stroke-width="1" stroke-dasharray="2 3"/>
  <circle cx="{p_eq[0]:.1f}" cy="{p_eq[1]:.1f}" r="2.3" fill="rgba(17,24,32,0.28)"/>

  <!-- Active Bloch state vector & arrowhead -->
  <line x1="{p_orig[0]:.1f}" y1="{p_orig[1]:.1f}" x2="{p_tip[0]:.1f}" y2="{p_tip[1]:.1f}" stroke="#111820" stroke-width="2.1" stroke-linecap="round"/>
  <polygon points="{p_tip[0]:.1f},{p_tip[1]:.1f} {a1[0]:.1f},{a1[1]:.1f} {a2[0]:.1f},{a2[1]:.1f}" fill="#111820"/>
  <circle cx="{p_tip[0]:.1f}" cy="{p_tip[1]:.1f}" r="11" fill="url(#sc-glow)"/>
  <circle cx="{p_tip[0]:.1f}" cy="{p_tip[1]:.1f}" r="4.2" fill="#c96628" stroke="#ffffff" stroke-width="1.4"/>

  <!-- Basis labels -->
  {''.join(labels_svg)}

  <!-- Divider & synchronized control pulse strip -->
  <line x1="{px0:.1f}" y1="344" x2="{px1:.1f}" y2="344" stroke="rgba(17,24,32,0.10)" stroke-width="1"/>
  <text x="{px0:.1f}" y="360" font-family="JetBrains Mono, STIX Two Math, DejaVu Sans Mono, monospace" font-size="10.5" fill="#33404d">Shaped π  |0⟩ → |1⟩</text>
  <text x="{px1:.1f}" y="360" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#0b6e78">F(T) = {f_final:.4f}</text>
  <line x1="{px0:.1f}" y1="{py_mid:.1f}" x2="{px1:.1f}" y2="{py_mid:.1f}" stroke="rgba(17,24,32,0.11)" stroke-width="1"/>
  <path d="{pulse_path(2)}" fill="none" stroke="#9a6d18" stroke-width="1.35" stroke-dasharray="3 3" opacity="0.92"/>
  <path d="{pulse_path(1)}" fill="none" stroke="#c96628" stroke-width="1.65" opacity="0.92"/>
  <path d="{pulse_path(0)}" fill="none" stroke="#0b6e78" stroke-width="1.95"/>
  <line x1="{snap_x:.1f}" y1="368" x2="{snap_x:.1f}" y2="416" stroke="rgba(17,24,32,0.34)" stroke-width="1.1"/>
  <text x="{px0:.1f}" y="434" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="500" fill="#0b6e78">u<tspan dy="2.5" font-size="9">x</tspan><tspan dy="-2.5">(t)</tspan></text>
  <text x="{px0 + 52:.1f}" y="434" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="500" fill="#9e5010">u<tspan dy="2.5" font-size="9">y</tspan><tspan dy="-2.5">(t)</tspan></text>
  <text x="{px0 + 104:.1f}" y="434" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="500" fill="#9a6d18">u<tspan dy="2.5" font-size="9">z</tspan><tspan dy="-2.5">(t)</tspan></text>
  <text x="{px1:.1f}" y="434" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#596673">t / T</text>
</svg>"""


def load_stats() -> str:
    tax = yaml.safe_load((ROOT / "data" / "taxonomy.yaml").read_text(encoding="utf-8"))
    n_topics = len(tax.get("topics", []))
    n_problems = len(list((ROOT / "content" / "problems").glob("*.md")))
    hams = yaml.safe_load((ROOT / "data" / "hamiltonians.yaml").read_text(encoding="utf-8"))
    n_models = len(hams.get("hamiltonians", hams) if isinstance(hams, dict) else hams)
    groups = yaml.safe_load((ROOT / "data" / "groups.yaml").read_text(encoding="utf-8"))
    n_groups = len(groups.get("groups", groups) if isinstance(groups, dict) else groups)
    n_papers = 0
    for pfile in (ROOT / "data" / "papers").glob("*.json"):
        data = json.loads(pfile.read_text(encoding="utf-8"))
        if isinstance(data, list):
            n_papers += len(data)
        elif isinstance(data, dict) and isinstance(data.get("papers"), list):
            n_papers += len(data["papers"])
    papers_label = f"{(n_papers // 100) * 100:,}+ papers" if n_papers >= 100 else f"{n_papers:,} papers"
    return f"{n_topics} topics · {papers_label} · {n_problems} open problems · {n_models} models · {n_groups} groups"


PAGE = """<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@600;700&display=swap">
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; width: {w}px; height: {h}px; overflow: hidden; }}
  body {{
    position: relative;
    background: #f6f5f0; color: #111820; font-family: Inter, -apple-system, sans-serif;
    background-image:
      radial-gradient(620px 380px at 12% 18%, rgba(20, 150, 158, 0.11), transparent 70%),
      radial-gradient(540px 360px at 88% 22%, rgba(45, 154, 114, 0.09), transparent 68%),
      radial-gradient(560px 340px at 84% 88%, rgba(201, 102, 40, 0.10), transparent 70%);
    display: grid;
    grid-template-columns: 1fr 446px;
    align-items: center;
    gap: 36px;
    padding: 48px 56px 56px 64px;
  }}
  .left {{
    display: flex; flex-direction: column; justify-content: center; height: 100%;
  }}
  .logo {{ width: 248px; margin-bottom: 30px; }}
  .logo svg {{ width: 100%; height: auto; display: block; }}
  h1 {{
    font-family: "Space Grotesk", sans-serif; font-weight: 700;
    font-size: 56px; line-height: 1.06; letter-spacing: -.03em;
    margin: 0 0 20px; color: #111820;
  }}
  h1 span {{ color: #0b6e78; }}
  .lead {{
    font-size: 21px; line-height: 1.48; color: #33404d;
    margin: 0 0 36px; max-width: 24em; font-weight: 400; text-wrap: balance;
  }}
  .metrics {{
    padding-top: 20px;
    border-top: 1px solid rgba(17, 24, 32, 0.14);
    font-family: "JetBrains Mono", monospace;
    font-size: 13.5px; letter-spacing: .01em;
    color: #596673;
    white-space: nowrap;
  }}
  .stage {{
    background: rgba(255, 255, 255, 0.78);
    border: 1px solid rgba(17, 24, 32, 0.11);
    border-radius: 18px;
    padding: 18px 18px 14px;
    box-shadow: 0 18px 44px rgba(17, 24, 32, 0.06);
    display: flex; align-items: center; justify-content: center;
  }}
  .stage svg {{ display: block; width: 100%; height: auto; }}
  .bar {{
    position: absolute; left: 0; right: 0; bottom: 0; height: 8px;
    background: linear-gradient(100deg, #14969e, #2d9a72 38%, #c89030 70%, #c96628);
  }}
</style></head>
<body>
  <div class="left">
    <div class="logo">{logo}</div>
    <h1>{title_a}<br><span>{title_b}</span></h1>
    <p class="lead">{lead}</p>
    <div class="metrics">{metrics}</div>
  </div>
  <div class="stage">{bloch_svg}</div>
  <div class="bar"></div>
</body></html>
"""


def find_browser(explicit: str | None) -> str:
    for b in ([explicit] if explicit else BROWSERS):
        if Path(b).exists() or shutil.which(b):
            return b
    sys.exit("no Chrome/Edge found; pass --browser PATH")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--browser", help="path of a Chromium-based browser")
    args = ap.parse_args()

    site = yaml.safe_load((ROOT / "config.yaml").read_text(encoding="utf-8"))["site"]
    # The light-theme wordmark: drop the dark-mode rule so the card looks the same everywhere.
    logo = (ROOT / "static" / "img" / "logo.svg").read_text(encoding="utf-8")
    logo = logo.replace("@media (prefers-color-scheme: dark) { svg { --ink: #eef1f2; } }", "")
    head, _, last = site["tagline"].rstrip(".").rpartition(" ")
    html = PAGE.format(
        w=W,
        h=H,
        logo=logo,
        title_a=head,
        title_b=last + ".",
        lead="Methods, limits, open problems, benchmarks, and literature.",
        metrics=load_stats(),
        bloch_svg=build_bloch_svg(),
    )

    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "card.html"
        page.write_text(html, encoding="utf-8")
        shot = Path(tmp) / "card.png"
        subprocess.run(
            [
                find_browser(args.browser),
                "--headless=new",
                "--no-sandbox",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={W},{H}",
                "--virtual-time-budget=4000",
                f"--screenshot={shot}",
                page.as_uri(),
            ],
            check=True,
            capture_output=True,
            timeout=120,
        )
        OUT.write_bytes(shot.read_bytes())
    print(f"wrote {OUT.relative_to(ROOT)} ({load_stats()})")


if __name__ == "__main__":
    main()
