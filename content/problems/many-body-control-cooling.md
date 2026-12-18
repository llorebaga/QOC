---
title: Does controlling a many-body quantum system in the thermodynamic limit require cooling?
question: >-
  In the thermodynamic limit $N \to \infty$ of a locally controlled quantum many-body system, does coherent unitary
  control generically lose finite-time controllability — making driven-dissipative cooling (entropy removal) a
  necessary resource for scalable many-body control?
status: open
topics: [many-body-control, quantum-speed-limits, quantum-thermodynamics, open-system-control]
posed_by:
  - key: koch2022roadmap
    where: Section 2.3 ("Quantum speed limit"). Citing the many-body controllability breakdown of Bukov et al. (2018)
      and the thermal-state quantum speed limit of Il'in & Lychkovskiy (2021), the roadmap explicitly poses the
      conjecture that driven-dissipative cooling may be the only generally viable route to controlling many-body
      quantum systems in the thermodynamic limit, and calls for its thermodynamic and mathematical characterization.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a quantum many-body system of $N$ interacting constituents (such as spins on a lattice) governed by a locally
addressable or globally driven Hamiltonian

$$H(t) = H_0 + \sum_{j=1}^{m} u_j(t)\, H_j,$$

with bounded control amplitudes $|u_j(t)| \le u_{\max}$, initialized in a state $\rho_0$, and tasked with preparing a
target state $\rho_{\mathrm{targ}}$ (or implementing a target unitary) within a finite protocol duration $T$ as the
system size grows ($N \to \infty$).

For a single qubit or fixed-size system, standard [[quantum-speed-limits|quantum speed limits]] (Mandelstam–Tamm and
Margolus–Levitin) relate the minimum time $T_{\mathrm{QSL}}$ to the energy standard deviation (uncertainty) $\Delta E$
or mean energy. In an extensive many-body system, however, $\Delta E \propto \sqrt{N}$ and $\langle H \rangle \propto N$,
causing conventional global speed limits to vanish as $N^{-1/2}$ or $N^{-1}$ and become uninformative — even while global
overlaps
$|\langle \psi_0 | \psi(t) \rangle|$ suffer from the Anderson orthogonality catastrophe and vanish exponentially in $N$
[@bukov2019geometric; @ilin2021thermal].

**Question.** As $N \to \infty$ under physically realistic (bounded, local or few-body) controls:

1. Does purely coherent unitary evolution generically exhibit an unavoidable breakdown of finite-time controllability
   (or a diverging protocol time $T(N) \to \infty$) for preparing non-trivial correlated target states across quantum
   phases, unless coupled to active dissipation?
2. Under what precise thermodynamic and dynamical conditions is driven-dissipative **cooling** (continuous entropy
   export to a cold bath) strictly necessary — and sufficient — to restore scalable, size-independent
   [[many-body-control|many-body controllability]] [@koch2022roadmap]?

## Why it matters

Preparing correlated ground states, topologically ordered phases, and entangled metrological states of large arrays of
atoms, ions, or superconducting qubits is a central objective of quantum simulation and computation. Standard
controllability theorems rely on finite-dimensional Lie algebras whose dimension grows exponentially with $N$, giving
no guarantee that reachable targets can be reached in sub-exponential time or with bounded local fields. Meanwhile,
[[quantum-thermodynamics|quantum thermodynamics]] links adiabaticity, excitations, and heat production during driving.
Settling whether cooling is fundamentally required — or when coherent controls suffice — dictates whether scalable
many-body quantum processors must be designed around [[open-system-control|driven-dissipative]] engineering rather
than purely unitary pulse optimization [@koch2022roadmap].

## Known results

**Breakdown of unitary many-body controllability and orthogonality bottlenecks.** Bukov et al. studied state preparation
in non-integrable spin chains (the mixed-field Ising model) with bounded global controls and observed a sharp
controllability and glassy control-phase transition as protocol duration shrinks, with unitary controllability potentially
lost in the thermodynamic limit [@bukov2018phases]; in companion geometric work, Bukov, Sels, and Polkovnikov further
analyzed the orthogonality-catastrophe bottleneck and geometric speed limits connecting distinct phases as system size
grows [@bukov2019geometric].

**Thermal-state quantum speed limits.** Il'in and Lychkovskiy derived a rigorous [[quantum-speed-limits|quantum speed
limit]] specifically for many-body systems initialized in Gibbs thermal states $\rho_\beta \propto e^{-\beta H_0}$
subject to a perturbation $V$ [@ilin2021thermal]. Crucially, unlike pure-state bounds that scale trivially with total
system size $N$, their thermal-state bound depends on temperature $\beta^{-1}$ and the norm of the perturbation
$[H_0, V]$ rather than the extensive total energy variance — remaining finite and non-trivial in the thermodynamic limit
$N \to \infty$ for local or finitely disturbing perturbations. In a companion study of closed-system driving from
finite-temperature initial states, Il'in, Aristova, and Lychkovskiy likewise established an adiabatic theorem whose error
scaling remains controlled in the thermodynamic limit [@ilin2021adiabatic].

**The cooling conjecture.** Synthesizing these results, the 2022 European Quantum Optimal Control Roadmap highlighted
that thermal states appear to be the only closed-system initial states known to preserve non-diverging speed-limit
control bounds in the thermodynamic limit, suggesting that actively coupling a driven many-body system to a cold
reservoir — driven-dissipative cooling — may be the only generally viable strategy to maintain controllability as
$N \to \infty$ [@koch2022roadmap].

**What is missing.** While dissipative state preparation and reservoir cooling have well-established protocols for
specific gapped frustration-free phases and stabilizer codes, no general theorem currently proves that unitary control
fails generically across all bounded local many-body Hamiltonians, nor establishes tight thermodynamic bounds (in terms
of entropy-export rate, bath temperature, and interaction range) separating what unitary driving can prepare from what
requires cooling [@koch2022roadmap].

## Status

**Open.** The question was explicitly posed as an open conjecture in the 2022 QOC Strategic Roadmap [@koch2022roadmap],
motivated by the many-body controllability transition of Bukov et al. [@bukov2018phases; @bukov2019geometric] and the
thermal-state bounds of Il'in and Lychkovskiy [@ilin2021thermal] (and with Aristova [@ilin2021adiabatic]). Neither a
general no-go theorem proving that coherent unitary control fails in the thermodynamic limit nor a comprehensive
thermodynamic characterization of cooling-assisted many-body controllability has been established.
