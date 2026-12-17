---
title: Minimum control dimension and bandwidth–time complexity of quantum optimal control
question: >-
  To steer a quantum system to an arbitrary reachable target state or unitary on an accessible manifold of real
  dimension $D_{\mathrm{acc}}$ within error $\epsilon$ in duration $T$, what is the tight minimum number of
  independent control parameters $N_c$ (equivalently, the minimal bandwidth–time product $B T$) — and when is the
  linear information-theoretic bound $N_c \sim D_{\mathrm{acc}}$ actually tight rather than requiring an exponentially
  larger control space or duration?
status: open
topics: [crab, grape, control-complexity, pulse-parametrization]
posed_by:
  - key: lloyd2014information
    where: >-
      Main result and concluding discussion (Phys. Rev. Lett. 113, 010502). Proves an information-theoretic upper bound
      on the number of bits (and hence control parameters) needed to specify a reachable transformation on a manifold of
      dimension $D$, while raising how the minimal control dimension and bandwidth scale in general interacting and
      many-body systems.
  - key: muller2022decade
    where: >-
      Sections 2.2 and 5 (Rep. Prog. Phys. 85, 076001). Reviews a decade of CRAB/dCRAB and quantum control complexity,
      highlighting the gap between the Lloyd–Montangero counting bound, empirical scaling of pulse dimension with
      accessible Hilbert-space dimension, and rigorous tight bounds for bandwidth-limited and noisy dynamics.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a closed quantum system governed by $H(t) = H_0 + \sum_{k=1}^m u_k(t)\, H_k$ over a time interval $[0, T]$,
with each control field $u_k(t)$ expanded in a finite [[pulse-parametrization|parametrization]] of total dimension
$N_c$ — such as piecewise-constant time bins in [[grape|GRAPE]] [@khaneja2005grape] or a truncated randomized Fourier
basis in [[crab|CRAB / dCRAB]] [@caneva2011crab; @rach2015dcrab]. By the Nyquist–Shannon sampling theorem, a real
control pulse of duration $T$ and bandwidth $B$ carries $N_c \approx 2 B T$ real degrees of freedom
[@lloyd2014information].

Let $\mathcal{M}_{\mathrm{acc}}(T)$ denote the manifold of states (or unitary operators) accessible from a fixed
initial condition within time $T$, and let $D_{\mathrm{acc}} = \dim_{\mathbb{R}} \mathcal{M}_{\mathrm{acc}}(T)$ be
its effective real dimension (up to $2d - 2$ for pure states on $\mathbb{C}^d$, or $d^2 - 1$ for $SU(d)$, though often
much smaller when evolution is restricted by symmetries, locality, or short time $T$).

**Question.** What are the tight necessary and sufficient bounds on the minimum control dimension $N_c(D_{\mathrm{acc}},
\epsilon, T)$ (and the resulting minimum bandwidth $B$ and duration $T$) required to reach any target in
$\mathcal{M}_{\mathrm{acc}}(T)$ to infidelity $\le \epsilon$ — and, conversely, for a *fixed* target such as a
many-body ground state or structured gate, how does the minimal [[control-complexity]] $N_c$ depend on system size,
entanglement, and the presence of noise [@lloyd2014information; @muller2022decade]?

## Why it matters

Optimal control succeeds in the lab because physically implementable pulses have strictly finite bandwidth $B$ (set by
arbitrary waveform generators, cryostat filters, or optical modulators) and finite duration $T$ (set by coherence
times). In practice, algorithms like [[crab|dCRAB]] often find high-fidelity solutions with far fewer parameters than
the naive Hilbert-space dimension suggests, yet choosing too few parameters introduces **artificial false traps** into
the optimization landscape [@rach2015dcrab; @muller2022decade]. Sharp bounds on $N_c$ would tell practitioners the
exact minimum pulse complexity needed to avoid under-parametrization traps, connect classical hardware bandwidth limits
directly to quantum speed limits, and establish when a many-body transformation admits a compressed, low-dimensional
control pulse.

## Known results

**The Lloyd–Montangero information-theoretic bound.** By equating the information needed to specify a target to
precision $\epsilon$ on a $D$-dimensional accessible manifold with the Shannon information carried by a pulse of
duration $T$ and bandwidth $B$, Lloyd and Montangero argued that the required number of parameters scales linearly with
the accessible dimension $D$ (specifically $N_c \le D$, up to constants and logarithmic factors in $1/\epsilon$, and
at most $2d - 2$ for pure states of a $d$-dimensional system, or $2D_{\mathrm{eff}}$ when counting amplitude and phase
components), provided the duration $T$ is long enough that the map from controls to targets covers the manifold
[@lloyd2014information].

**Numerical scaling and the CRAB complexity bound.** Caneva et al. tested this scaling numerically across spin chains
and few-level systems using CRAB [@caneva2011crab], observing a sharp transition in achievable infidelity once the
number of optimized parameters crosses a threshold proportional to the effective explored Hilbert-space dimension
[@caneva2014complexity]. The dressed-CRAB (dCRAB) algorithm showed that iteratively updating low-dimensional random
basis "super-iterations" can escape false traps induced by fixed truncation of the basis, without simultaneously
optimizing a high-dimensional pulse — though the total cumulative number of basis functions still cannot bypass
fundamental counting limits [@rach2015dcrab; @muller2022decade].

**Noisy and bandwidth-limited extensions.** Müller et al. derived information-theoretic bounds for optimal control of
*noisy* and open quantum systems, incorporating the loss of mutual information between control parameters and final
states due to decoherence and showing how noise limits the effective information extractable per unit bandwidth and
time [@muller2022noisybounds].

**Why tight general bounds remain open.** The Lloyd–Montangero bound leaves several critical issues unresolved
[@muller2022decade]:
- It does not provide an exact, tight prefactor or a *constructive* guarantee that a *fixed* basis (e.g., Fourier or
  piecewise-constant) of size $N_c \approx D_{\mathrm{acc}}$ achieves surjectivity onto $\mathcal{M}_{\mathrm{acc}}(T)$
  without singularities or exponentially large pulse durations $T$.
- Determining $D_{\mathrm{acc}}$ a priori for interacting many-body systems — or bounding the control complexity of a
  *single* target state when the full Hilbert space has dimension $d = 2^n$ — lacks a rigorous general theory, leaving
  open how $N_c$ scales with $n$ across gapped, critical, and chaotic regimes [@caneva2014complexity; @muller2022decade].
- The exact joint trade-off among $(N_c, T, B, \|u\|_\infty, \epsilon)$ when amplitude constraints and bandwidth limits
  act simultaneously remains uncharacterized outside simple models.

## Status

**Open.** The information-theoretic counting framework of Lloyd and Montangero [@lloyd2014information], its noisy
extension [@muller2022noisybounds], and empirical studies with CRAB/dCRAB [@caneva2014complexity; @muller2022decade]
capture the qualitative scaling of pulse dimension with accessible dimension $D_{\mathrm{acc}}$. Tight, constructive
necessary and sufficient bounds on minimal control dimension and bandwidth–time complexity — especially with
simultaneous amplitude limits, fixed bases, or interacting many-body dynamics — remain open.
