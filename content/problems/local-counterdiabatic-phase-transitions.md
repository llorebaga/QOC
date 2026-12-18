---
title: Traversing many-body quantum phase transitions with local counterdiabatic driving
question: >-
  Which many-body quantum phase transitions can be traversed with finite fidelity in finite time using bounded,
  geometrically local counterdiabatic (or Floquet-engineered) control — and what are the exact error and locality
  scaling laws across critical points?
status: partial
topics: [shortcuts-to-adiabaticity, floquet-engineering, many-body-control, cold-atoms]
posed_by:
  - key: guery2019sta
    where: Section III.G and Section VIII (Rev. Mod. Phys. 91, 045001). Reviews many-body shortcuts to adiabaticity
      and highlights the fundamental obstacle that exact counterdiabatic driving becomes exponentially nonlocal and
      divergent at quantum critical points, posing the design of feasible local counterdiabatic controls across phase
      transitions as a key open challenge.
  - key: claeys2019floquetcd
    where: Introduction and Discussion (Phys. Rev. Lett. 123, 090602). Introduces nested-commutator Floquet engineering
      of approximate local counterdiabatic potentials and emphasizes that understanding the locality and scaling
      limits of such protocols across interacting many-body phase transitions remains open.
  - key: balducci2026traversable
    where: Section I and Section VII (Discussion & Outlook, arXiv:2605.31472). Classifies quantum phase transitions into
      geometrically traversable versus nontraversable classes via the Fubini–Study distance across criticality, while
      leaving open additional nontraversability mechanisms, Berezinskii–Kosterlitz–Thouless (BKT), disordered, and
      Floquet transitions, as well as optimal finite-range local approximations across traversable critical points.
added: 2026-12-03
updated: 2026-12-17
review: draft
---

## Statement

Consider a family of $N$-body local Hamiltonians $H(\lambda)$ tuned along a path $\lambda(t)$ from an easily prepared
initial ground state $|\psi_0(\lambda_i)\rangle$ to a correlated target ground state $|\psi_0(\lambda_f)\rangle$ across
a quantum phase transition (QPT) at $\lambda = \lambda_c$ where the many-body spectral gap $\Delta(\lambda)$ closes as
$N \to \infty$.

In [[shortcuts-to-adiabaticity|shortcuts to adiabaticity]] (STA), **counterdiabatic (CD) driving** suppresses all
non-adiabatic excitations exactly for any ramp speed $\dot{\lambda}(t)$ by augmenting the Hamiltonian with the
**adiabatic gauge potential** (AGP) $\mathcal{A}_\lambda$:

$$H_{\mathrm{CD}}(t) = H\big(\lambda(t)\big) + \dot{\lambda}(t)\,\mathcal{A}_\lambda\big(\lambda(t)\big), \qquad
\big[i \partial_\lambda H - [\mathcal{A}_\lambda, H],\, H\big] = 0.$$

Away from criticality in gapped systems, $\mathcal{A}_\lambda$ can be well approximated by quasi-local operators,
whereas at a quantum critical point the exact AGP develops long-range $k$-body interactions and diverging norms
[@kolodrubetz2017geometry; @guery2019sta]. Experimentally — in [[cold-atoms|ultracold atoms]], Rydberg arrays, trapped
ions, and spin chains — only **geometrically local** (finite interaction range $\ell$) or **Floquet-engineered**
approximations $\mathcal{A}_\lambda^{(\ell)}$ of bounded control cost are implementable [@sels2017local;
@claeys2019floquetcd; @campbell2017tradeoff].

**Question.** For an interacting [[many-body-control|many-body]] quantum phase transition in the thermodynamic limit
$N \to \infty$:

1. What are the complete necessary and sufficient conditions classifying which QPTs (continuous, discontinuous,
   topological/BKT, disordered, and Floquet) are **traversable** — admitting a finite-time path with non-vanishing
   ground-state fidelity or bounded intensive excitation density under local counterdiabatic driving — versus
   fundamentally **nontraversable** [@balducci2026traversable]?
2. For traversable transitions, what is the optimal trade-off between operator locality/expansion order $\ell$,
   control duration $T$, energetic cost, and residual diabatic error $\epsilon(N, \ell, T)$ [@guery2019sta;
   @claeys2019floquetcd; @orfi2026efficient]?

## Why it matters

Fast, high-fidelity ground-state preparation across quantum phase transitions is central to quantum annealing,
[[cold-atoms|ultracold-atom]] quantum simulation, and state preparation of topological or entangled phases.
Standard adiabatic ramps suffer from Kibble–Zurek defect formation whenever the ramp crosses a closing gap in finite
time, while exact CD driving demands unphysical all-to-all $N$-body couplings and full diagonalization. Characterizing
precisely when local variational or [[floquet-engineering|Floquet-engineered]] counterdiabatic driving overcomes
criticality — and when geometric obstructions prohibit it regardless of pulse shape — establishes the fundamental limits
of local many-body shortcuts [@guery2019sta; @balducci2026traversable].

## Known results

**Variational local CD and Floquet engineering.** Sels and Polkovnikov showed that exact diagonalization can be
bypassed by minimizing a quadratic action $S(\mathcal{A}) = \mathrm{Tr}\!\big[( \partial_\lambda H + i[\mathcal{A}, H] )^2\big]$
over an ansatz of geometrically local operators, substantially suppressing Kibble–Zurek excitations across spin-chain
phase transitions [@sels2017local]. Claeys et al. expanded the AGP in nested commutators of $H$ and $\partial_\lambda H$:

$$\mathcal{A}_\lambda^{(\ell)} = i \sum_{k=1}^{\ell} \alpha_k(\lambda)\, \underbrace{[H, [H, \dots [H,}_{2k-1} \partial_\lambda H] \dots ]],$$

and showed how these nested-commutator terms can be synthesized dynamically via high-frequency
[[floquet-engineering|Floquet engineering]] without physically engineering multi-body hardware couplings
[@claeys2019floquetcd]. Meanwhile, Campbell and Deffner quantified the fundamental energetic cost–speed trade-off of
counterdiabatic driving in terms of the norm of $\mathcal{A}_\lambda$ and quantum speed limits [@campbell2017tradeoff].

**Polylogarithmic efficiency in gapped phases.** Away from criticality, Orfi and Sels proved that for *gapped*,
geometrically local many-body Hamiltonians, the nested-commutator local CD expansion achieves target infidelity
$\epsilon$ with expansion order scaling only **polylogarithmically** in $N$ and $1/\epsilon$ — rigorously justifying
the efficiency of local variational CD driving throughout gapped phases [@orfi2026efficient].

**Geometric classification of traversable vs. nontraversable QPTs.** Crossing criticality itself, Balducci et al.
introduced a geometric classification based on the intensive **Fubini–Study path length** (quantum geometric tensor
metric) across the transition [@balducci2026traversable]. They proved that:
- **Traversable QPTs** — characterized by a *finite* Fubini–Study length density across $\lambda_c$, enabling finite-time
  local counterdiabatic traversal with controlled error — include all continuous phase transitions obeying standard
  hyperscaling, as well as discontinuous (first-order) transitions protected by an enhanced continuous symmetry at the
  transition point.
- **Nontraversable QPTs** — characterized by a *diverging* geometric distance — include continuous transitions in the
  mean-field / all-to-all universality class and generic first-order transitions with exponentially closing gaps, where
  no bounded local protocol can smoothly connect the phases in finite time [@balducci2026traversable].

**Certified AGP approximations and digital simulation bounds.** Recent work has sharpened quantitative error and
complexity certificates for finite-order counterdiabatic protocols. Zhang et al. combined weighted Remez–Chebyshev
filters with feed-forward neural-network variational Monte Carlo (FFNN–VMC) to approximate the AGP, deriving
continuous-time leakage and sufficient-order bounds alongside certified positive-error lower bounds over low-order
Bose–Hubbard classes and a chain-length-uniform final local trace-distance bound on a uniformly gapped open
ferromagnetic Ising path [@zhang2026remez]. Complementarily, Montenegro, de Oliveira, and Fanchini derived general
complexity bounds for *digital* counterdiabatic Hamiltonian simulation in terms of the driving strength and its rate of
change along an adiabatic path, showing that pairing digital CD driving with subsequent eigenstate filtering yields a
high-precision state-preparation route (and an optimal-query-complexity quantum linear-system solver given constant
overlap) [@montenegro2026cdsim].

**What remains open.** Extending the traversability classification to Berezinskii–Kosterlitz–Thouless (BKT) transitions,
disordered and many-body localized transitions, and driven Floquet QPTs — as well as establishing tight locality-order
bounds $\ell(N, \epsilon)$ directly *at* traversable critical points (where the gapped assumptions of
[@orfi2026efficient; @zhang2026remez] break down) — remains open [@balducci2026traversable].

## Status

**Partial progress.** Local variational and Floquet-engineered CD methods are well established [@sels2017local;
@claeys2019floquetcd], polylogarithmic locality scaling and certified local error bounds hold throughout gapped phases
[@orfi2026efficient; @zhang2026remez], digital CD simulation complexity is bounded in terms of drive strength and rate
[@montenegro2026cdsim], and a Fubini–Study geometric classification separates traversable hyperscaling transitions from
nontraversable mean-field and generic first-order transitions [@balducci2026traversable]. Complete necessary and
sufficient conditions covering BKT, disordered, and Floquet transitions — and optimal finite-range locality scaling
directly across critical points — remain open [@guery2019sta; @balducci2026traversable].
