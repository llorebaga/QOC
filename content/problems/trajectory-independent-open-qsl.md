---
title: Tight, attainable, and trajectory-independent quantum speed limits for controlled open systems
question: >-
  Given a controlled open quantum system with specified generators (drift, bounded controls, and dissipator), an
  initial state $\rho_0$, and a reachable target state $\rho_f$, can one construct a quantum speed limit
  $T_{\mathrm{QSL}}(\rho_0, \rho_f)$ that is simultaneously *trajectory-independent* (requiring no prior knowledge of
  the optimal path $\rho(t)$), *tight*, and *attainable* in arbitrary dimension $d \ge 3$?
status: partial
topics: [quantum-speed-limits, open-system-control, geometric-control]
posed_by:
  - key: deffner2017review
    where: >-
      Sections 4, 5.3, and 8 (Final remarks) (J. Phys. A 50, 453001). Reviews Mandelstam–Tamm and Margolus–Levitin
      bounds for driven and open systems, emphasizing that existing open-system QSLs depend explicitly on the realized
      trajectory $\rho(t)$ and are generically loose compared to the true minimum evolution time.
  - key: pires2016generalized
    where: >-
      Section V (Phys. Rev. X 6, 021031). Derives an infinite family of geometric QSLs from contractive Riemannian metrics
      and highlights the open challenge of identifying a single metric yielding the tightest, attainable bound for
      general open-system evolutions.
  - key: larsen2026trajectory
    where: >-
      Introduction and Conclusion (Phys. Rev. A 114, 012439). Notes that existing open-system QSLs depend on the chosen
      trajectory/schedule, derives schedule-independent lower bounds for controlled Lindblad annealing, and leaves open
      tight, attainable trajectory-independent bounds across general multi-control open dynamics.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a controlled [[open-system-control|open quantum system]] evolving on the state space $\mathcal{S}(\mathbb{C}^d)$
according to a time-local master equation

$$\dot{\rho}(t) = \mathcal{L}_{u(t)}\big(\rho(t)\big), \qquad \rho(0) = \rho_0, \qquad u \in \mathcal{U},$$

where $\mathcal{U}$ specifies the admissible controls (for example, bounded amplitudes $|u_k(t)| \le u_{\max}$, a
fixed annealing schedule $s(t) \in [0, 1]$, or a family of GKSL generators of CPTP evolutions). Let
$T^*(\rho_0 \to \rho_f)$ denote the true minimum time over all admissible protocols $u \in \mathcal{U}$ achieving
$\rho(T) = \rho_f$.

A **[[quantum-speed-limits|quantum speed limit]] (QSL)** is a lower bound $T \ge T_{\mathrm{QSL}}$. Most open-system
QSLs take the geometric form

$$T \ge \frac{D(\rho_0, \rho_f)}{\overline{v}[\rho]}, \qquad
\overline{v}[\rho] = \frac{1}{T}\int_0^T v\big(\rho(t), \mathcal{L}_{u(t)}(\rho(t))\big)\, dt,$$

where $D$ is a contractive distance (such as the Bures angle, Wigner–Yanase angle, or trace distance — or a related
distinguishability measure such as relative purity) and $v$ is an instantaneous speed norm
[@deffner2013nonmarkovian; @pires2016generalized; @deffner2017review]. Because $\overline{v}$
integrates along the actual trajectory $\rho(t)$, evaluating $T_{\mathrm{QSL}}$ requires already knowing the control
protocol and solving the dynamics — and even then, the bound can fall far below $T^*(\rho_0 \to \rho_f)$ when the
available controls cannot follow a geodesic of $D$.

**Question.** For general dimension $d \ge 3$ and a physically constrained generator class $\mathcal{L}_{u}$, what
explicit lower bound $T_{\mathrm{QSL}}(\rho_0, \rho_f)$ satisfies all three criteria:
1. *Trajectory-independence:* computable solely from $\rho_0$, $\rho_f$, and the generator family (without simulating
   an explicit path $\rho(t)$);
2. *Tightness / attainability:* $T_{\mathrm{QSL}}(\rho_0, \rho_f) = T^*(\rho_0 \to \rho_f)$ (or matches it up to a
   known tight constant) for admissible protocols, including non-Markovian and dissipative dynamics; and
3. *Non-trivial scaling:* faithfully tracks how $T^*$ scales with dissipation strength, control bandwidth/amplitude,
   and system size $n$ [@deffner2017review; @larsen2026trajectory; @mai2026universal]?

## Why it matters

In quantum optimal control, a speed limit is most useful *before* running an expensive numerical optimization: it fixes
the shortest pulse duration $T$ for which GRAPE, Krotov, or CRAB can possibly converge [@caneva2009qsl]. A
trajectory-dependent QSL can only grade a pulse *after* it is found, and a loose QSL wastes optimization sweeps and
coherence budget. In noisy hardware, [[geometric-control|geometric]] constraints on $\mathcal{L}_u$ make $T^*$ far
larger than naive norm bounds; tight, trajectory-independent open-system QSLs would directly quantify the minimal time
for noisy state preparation, thermalization, cooling, and dissipative quantum annealing.

## Known results

**Classical open-system QSLs and metric families.** Deffner and Lutz established a unified Mandelstam–Tamm /
Margolus–Levitin-type bound for non-Markovian open systems in terms of the Bures angle and operator/Schatten norms of
$\mathcal{L}_t(\rho_t)$, showing that non-Markovian memory effects can speed up evolution [@deffner2013nonmarkovian].
Pires et al. generalized this to an infinite family of speed limits indexed by all contractive Riemannian metrics on
density matrices (via the Morozova–Čencov–Petz theorem), demonstrating that the Wigner–Yanase skew-information metric
can outperform the Bures/quantum Fisher metric for specific open evolutions — while leaving the choice of optimal
metric process-dependent [@pires2016generalized; @deffner2017review].

**Attainability for prescribed processes and qubits ($d = 2$).** Mai and Yu derived a tight and attainable QSL for
*prescribed* open-system evolutions by constructing a bound saturated whenever the evolution follows an optimal path
associated with a trace-distance/eigenvalue decomposition [@mai2023attainable]. Extending from a prescribed evolution
to the shortest *physically achievable* transformation connecting arbitrary qubit states $\rho_0$ and $\rho_f$, Mai
and Yu introduced a unified geometric distance decomposing any qubit transformation into angular (coherent eigenvector
rotation) and radial (dissipative eigenvalue change) components, yielding a universal attainable QSL for qubit
evolutions [@mai2026universal].

**Trajectory-independent bounds for annealing.** To eliminate schedule dependence in closed-system quantum annealing,
García-Pintos, Sahasrabudhe, and Arenz derived strictly schedule-independent lower bounds on minimum annealing times
using properties of the Hamiltonian and target state alone [@garciapintos2025annealing]. Larsen et al. generalized this
approach to open quantum systems governed by a Lindblad master equation, deriving trajectory- and schedule-independent
lower bounds for open-system annealing times that capture key scaling with dissipator strength and match expected
high-temperature asymptotic scaling for Ising thermal-state preparation [@larsen2026trajectory].

**What remains open.** For a *closed* system with restricted controls, even the geometric QSL conjecture of Bukov,
Sels, and Polkovnikov required subtle refinement (see [the Bukov–Sels–Polkovnikov speed limit](../geometric-speed-limit-state-preparation/)).
In *open* systems with $d \ge 3$, no single closed-form bound is yet simultaneously trajectory-independent, attainable
over arbitrary constrained multi-control Lindblad (or non-Markovian) generators, and tight across both coherent-limited
and dissipation-limited regimes [@deffner2017review; @larsen2026trajectory; @mai2026universal].

## Status

**Partial progress.** Contractive-metric QSLs are thoroughly classified for prescribed trajectories
[@deffner2013nonmarkovian; @pires2016generalized; @mai2023attainable], universal attainable state-to-state QSLs have
been obtained for qubits ($d = 2$) [@mai2026universal], and schedule-independent lower bounds now exist for closed and
Lindblad quantum annealing [@garciapintos2025annealing; @larsen2026trajectory]. General tight, attainable,
trajectory-independent speed limits for constrained controlled open systems in dimension $d \ge 3$ — including
non-Markovian dynamics — remain open.
