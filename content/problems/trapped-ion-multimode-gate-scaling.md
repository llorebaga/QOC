---
title: Scalable, fast multi-qubit entangling gates in large trapped-ion chains
question: >-
  In a linear crystal of $N$ trapped ions coupled through $N$ (or $3N$) collective motional modes, what are the
  fundamental optimal scalings — in gate duration $T(N)$, laser power $P(N)$, and classical pulse-design complexity —
  for implementing an arbitrary target pairwise entangling interaction $\exp\!\big(-i \sum_{j<k} J_{jk} \sigma_x^{(j)}
  \sigma_x^{(k)}\big)$ while decoupling all motional modes, maintaining robustness to mode-frequency drift, and
  controlling off-resonant carrier and out-of-Lamb-Dicke errors?
status: partial
topics: [trapped-ions, gate-synthesis, pulse-level-compilation, robust-optimal-control]
posed_by:
  - key: grzesiak2020efficient
    where: >-
      Introduction and Discussion (Nat. Commun. 11, 2963). Formulates the synthesis of simultaneous arbitrary pairwise
      entangling gates across an $N$-ion crystal and highlights the tension between classical solvability of the
      coupled motional/phase constraints, minimum laser power, gate duration, and robustness as $N$ grows.
  - key: peleg2026lsf
    where: >-
      Abstract and Sections I–III (PRX Quantum 7, 033021). Notes that designing optimal multiqubit entangling gates in
      long ion crystals involves an NP-hard constrained optimization problem; introduces the polynomial-time LSF method
      demonstrating $O(N)$ gate duration for $O(N^2)$ simultaneous couplings up to $N = 100$ ions, while leaving exact
      global optimality and noise/power scaling limits open.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a one-dimensional Coulomb crystal of $N$ [[trapped-ions|trapped-ion]] qubits driven by individually addressed,
modulated bichromatic laser fields (generalizing the Mølmer–Sørensen interaction) with effective spin–motion drive
envelopes $\Omega_j(t)$ (incorporating the bichromatic modulation and factor of $1/2$) on ion $j = 1, \dots, N$ over
duration $T$. Within the Lamb–Dicke regime and rotating-wave approximation, integrating the spin-dependent force via a
second-order Magnus expansion yields the target all-to-all Ising unitary
$U(T) = \exp\!\big(-i \sum_{j < k} \Theta_{jk}\, \sigma_x^{(j)} \sigma_x^{(k)}\big)$ provided two sets of constraints
hold simultaneously [@grzesiak2020efficient; @peleg2026lsf]:

1. **Motional decoupling ($O(N^2)$ linear constraints):** Every ion $j$ returns every collective phonon mode $m \in
   \{1, \dots, N\}$ (with frequency $\omega_m$ and Lamb–Dicke participation $\eta_{jm}$) to its initial phase-space
   point:
   $$\alpha_{jm}(T) = -i \eta_{jm} \int_0^T \Omega_j(t)\, e^{i \omega_m t}\, dt = 0.$$
   (Adding $r$-th-order [[robust-optimal-control|robustness]] against uniform motional-mode frequency drifts imposes
   further linear moment constraints $\int_0^T t^\ell \Omega_j(t)\, e^{i \omega_m t}\, dt = 0$ for $\ell = 1, \dots, r$.)
2. **Target entanglement map ($O(N^2)$ quadratic constraints):** Each pair $(j, k)$ accumulates the desired geometric
   phase $\Theta_{jk}$:
   $$\chi_{jk}[\Omega_j, \Omega_k] = \Theta_{jk}, \qquad 1 \le j < k \le N,$$
   where $\chi_{jk}$ is a real bilinear functional of the drives on ions $j$ and $k$.

Beyond the idealized Lamb–Dicke picture, pushing $T$ downward increases the required Rabi frequencies $|\Omega_j(t)|$,
magnifying **off-resonant carrier excitation** and **higher-order Lamb–Dicke** (spin–motion) corrections
[@anikin2025fast; @valdesmartinez2026lambdicke].

**Question.** As the ion-chain size $N \to \infty$ (with typical motional mode spacing shrinking as $O(1/N)$ or faster):
1. What are the provably tight lower and upper bounds on minimum gate duration $T^*(N)$ and optical power $P^*(N)$
   for arbitrary target maps $\Theta$ (versus sparse graphs or single pairs), including $r$-th-order drift robustness?
2. Which classes of target maps $\Theta$ admit polynomial-time *power-optimal* pulse synthesis (given that solving
   general coupled quadratic constraints while minimizing $\sum_j \|\Omega_j\|_2^2$ is NP-hard) [@peleg2026lsf]?
3. How do exact compensation schemes for off-resonant carrier and out-of-Lamb-Dicke errors scale with $N$, phonon
   occupation $\bar{n}$, and internal-level dimension $d$ [@anikin2025fast; @valdesmartinez2026lambdicke]?

## Why it matters

Trapped-ion crystals naturally offer all-to-all connectivity mediated by shared phonon modes, making native
multi-qubit [[gate-synthesis]] and [[pulse-level-compilation]] a major architectural advantage over nearest-neighbor
platforms (for example, implementing an entire stabilizer-code syndrome extraction or QAOA layer in one global pulse).
Yet as chains grow toward 50–100+ ions, mode crowding tightens the speed–power–fidelity trade-off and turns classical
pulse synthesis into a bottleneck, directly determining how large a single ion-chain module can be before architects
must resort to ion shuttling (QCCD) or photonic interconnects [@grzesiak2020efficient; @peleg2026lsf].

## Known results

**Efficient pulse construction and power optimality for pairs.** Grzesiak et al. formulated a general
amplitude-modulated pulse framework realizing arbitrary simultaneous pairwise entangling gates ("EASE" gates) in a
single trapped-ion chain, solving the linear decoupling constraints first and constructing explicit solutions to the
quadratic phase equations — though the general solutions are not guaranteed to be power-optimal
[@grzesiak2020efficient]. For a *single* ion pair embedded in a larger chain, Blümel et al. derived power-optimal,
mode-drift-stabilized pulses by reducing the single quadratic constraint on the null space of the linear decoupling
equations to an eigenvalue problem [@blumel2021power].

**Polynomial-time scaling to 100 ions (LSF).** For general all-to-all multiqubit maps $\Theta$, Peleg et al. emphasized
that the coupled non-convex quadratic optimization problem is NP-hard, and introduced the **large-scale fast (LSF)**
spectral toolbox to design fast, robust, programmable multiqubit gates in polynomial runtime — demonstrating explicit
solutions on chains of up to $N = 100$ ions (including a 49-ion stabilizer-code gate) [@peleg2026lsf]. Numerically and
analytically, they found that although a dense map contains $O(N^2)$ simultaneous pairwise couplings, the minimum
feasible gate duration scales linearly as $O(N)$ (proportional to the chain size divided by the phonon group velocity),
yielding a net parallelism speedup over sequential two-qubit gates, and derived practical drive-power estimates tied to
the nuclear norm of $|\Theta|$ [@peleg2026lsf].

**Beyond ideal Lamb–Dicke and RWA assumptions.** Anikin et al. showed that in fast Mølmer–Sørensen gates on multi-ion
chains, the non-commuting off-resonant carrier term renormalizes the effective spin-dependent force, and proved that a
simple nonlinear transformation of amplitude-modulated pulses compensates it — pushing carrier-induced infidelity below
$10^{-4}$ at gate times of tens of microseconds across chains up to 20 ions [@anikin2025fast]. Outside the Lamb–Dicke
regime, Valdes Martinez et al. introduced an efficient fifth-order Magnus-expansion pulse-optimization scheme for
multi-level (qudit) trapped-ion gates, reducing out-of-Lamb-Dicke infidelity by two orders of magnitude numerically and
verifying three-level phase-space insensitivity experimentally on a single ion [@valdesmartinez2026lambdicke].

**What remains open.** Although LSF finds feasible solutions quickly in practice, it does not guarantee globally
power-optimal or time-optimal pulses across arbitrary NP-hard instances, nor is a rigorous worst-case theorem known for
the exact scaling of $T^*(N)$ and $P^*(N)$ with simultaneous drift robustness, cross-talk, motional heating, off-resonant
carrier transitions, and higher-order Lamb–Dicke terms combined in 100+ ion crystals (or 2D ion arrays)
[@peleg2026lsf; @valdesmartinez2026lambdicke].

## Status

**Partial progress.** Power-optimal stabilized single-pair gates are solved [@blumel2021power], arbitrary simultaneous
EASE gates are demonstrated [@grzesiak2020efficient], polynomial-time heuristics like LSF achieve $O(N)$ duration for
$O(N^2)$ couplings up to 100 ions [@peleg2026lsf], and dedicated compensation methods mitigate fast carrier and
out-of-Lamb-Dicke errors [@anikin2025fast; @valdesmartinez2026lambdicke]. Tight global optimality bounds, worst-case
power/duration scaling under combined robustness constraints, and unified full-Hamiltonian scaling beyond the
Lamb–Dicke regime in large chains remain open.
