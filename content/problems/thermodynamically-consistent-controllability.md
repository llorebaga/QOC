---
title: Controllability of open quantum systems under thermodynamically consistent dissipation
question: >-
  For a finite-dimensional open quantum system driven by time-dependent coherent controls in the presence of a thermal
  bath whose dissipator depends self-consistently on the instantaneous drive, what are the necessary and sufficient
  criteria for the reachability of a given target dynamical map $\Lambda_f$ (or state $\rho_f$)?
status: open
topics: [open-system-control, quantum-thermodynamics, controllability]
posed_by:
  - key: koch2022roadmap
    where: >-
      Section 5.3.6 ("Quantum thermodynamics", EPJ Quantum Technol. 9, 19). Reviews open-system controllability beyond
      the phenomenological switchable-bath model and explicitly states: "An open problem are the controllability
      criteria for dynamical maps $\Lambda_f$ under thermodynamically consistent dissipation."
  - key: kallush2022controlling
    where: >-
      Introduction and Discussion (Sci. Adv. 8, eadd0828). Demonstrates that non-adiabatic, thermodynamically consistent
      master equations couple the dissipative generator to the control field — altering reachability relative to fixed
      Lindbladians — while leaving general operator-level controllability criteria open.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a $d$-dimensional [[open-system-control|open quantum system]] driven by a time-dependent Hamiltonian
$H_S(t) = H_0 + \sum_{k=1}^m u_k(t)\, H_k$ and weakly coupled to a thermal reservoir at inverse temperature $\beta$.
In the phenomenological Markovian approximation, the Gorini–Kossakowski–Sudarshan–Lindblad (GKSL) dissipator
$\mathcal{D}$ is treated as fixed and independent of the controls $u(t)$. Whenever the driving is strong or fast,
however, a fixed dissipator can violate the laws of [[quantum-thermodynamics|thermodynamics]] (for example, failing to
drive the system toward the instantaneous Gibbs state or generating spurious heat flows) [@dann2018timedependent;
@koch2022roadmap].

Under a microscopic derivation using time-dependent dynamical invariants — the **non-adiabatic master equation**
(NAME) — the dissipative generator remains of GKSL form (generating a completely positive, trace-preserving evolution)
at every instant, but its jump operators and decay rates depend functionally on the full control protocol $u(\cdot)$
through the eigenoperators of the instantaneous system evolution:

$$\dot{\rho}(t) = -i\big[H_S(t),\, \rho(t)\big] + \mathcal{D}_{u(t)}\big(\rho(t)\big), \qquad
\rho(T) = \Lambda_T[u]\big(\rho(0)\big),$$

satisfying instantaneous detailed balance relative to the bath temperature [@dann2018timedependent; @kallush2022controlling].

**Question.** Given a drift Hamiltonian $H_0$, control operators $\{H_k\}$, and a system–bath coupling operator $S$
at inverse temperature $\beta$, what are the necessary and sufficient [[controllability]] criteria determining which
CPTP dynamical maps $\Lambda_f$ belong to the reachable set $\{\Lambda_T[u] : T \ge 0,\; u \in \mathcal{U}\}$ — or its
closure — under thermodynamically consistent, drive-dependent dissipation [@koch2022roadmap]?

## Why it matters

Real quantum processors, molecular systems, and quantum heat engines operate under simultaneous strong driving and
finite-temperature dissipation. Standard Lie-semigroup controllability criteria assume a fixed dissipator $\mathcal{D}$
that cannot be reshaped by coherent controls, whereas in thermodynamically consistent dynamics the drive actively
modifies the Bohr frequencies sampled from the bath spectral density, the jump operators, and the effective decay
channels [@dann2018timedependent; @kallush2022controlling; @aroch2025thermally].

Because this turns the master equation into a genuinely nonlinear control-dependent open-system evolution, fixed-Lindblad
theorems can both miss protocols that exploit the drive–bath interplay (such as enhanced cooling or heat-engine
cycles) and permit unphysical state transitions that violate the second law. Exact reachability criteria for maps
$\Lambda_f$ would put noisy gate synthesis, dissipative state preparation, and finite-time quantum thermal machines on
a rigorous foundation [@koch2022roadmap].

## Known results

**Fixed-Lindblad semigroup picture.** When the dissipator $\mathcal{D}$ is fixed and independent of $u(t)$, reachable
sets are governed by the Lie-semigroup formalism on the space of superoperators [@dirr2009semigroup]. In the idealized
*switchable-bath* model — where arbitrary fast unitary control is supplemented by a single thermalizing dissipator that
can be toggled on and off — state-level reachability can be bounded tightly using $d$-majorization and thermal
operations [@dirr2019reachable; @vomende2020dmajorization; @koch2022roadmap] (see the companion problem on
[reachable states of controlled Markovian systems](../markovian-thermal-reachability/)).

**Thermodynamically consistent, control-dependent master equations.** Dann, Levy, and Kosloff derived the non-adiabatic
master equation from a microscopic system–bath Hamiltonian using dynamical symmetries of the driven free evolution,
obtaining a GKSL generator that respects complete positivity and thermodynamic consistency even for rapid,
non-commuting drives [@dann2018timedependent].

**Coherent control alters the reachable set.** Using this thermodynamically consistent framework, Kallush, Dann, and
Kosloff showed that coherent driving can steer transitions and achieve state transformations that are unreachable under
a static (control-independent) Lindbladian — effectively "controlling the uncontrollable" dissipative dynamics by
reshaping the jump operators and bath sampling via $u(t)$ [@kallush2022controlling]. More recently, Aroch, Kallush,
and Kosloff applied optimal control directly to the NAME generator to synthesize one- and two-qubit gates embedded in
multilevel thermal systems, showing that optimized drives redistribute dissipative action between logical and ancillary
subspaces and reduce thermal gate infidelity by orders of magnitude in accessible regimes [@aroch2025thermally].

**Why map-level criteria remain open.** Unlike unitary control (where the Lie algebra rank condition characterizes the
entire reachable group), or fixed-Lindblad control (which yields a control-affine system on the semigroup of CPTP maps),
the non-local-in-time dependence of $\mathcal{D}_{u(t)}$ on the driven propagator breaks standard bilinear Lie-semigroup
theorems. Even for low-dimensional systems, no general algebraic criterion — comparable to LARC or
$d$-majorization — is known for deciding whether a target noisy gate or CPTP map $\Lambda_f$ is reachable
[@koch2022roadmap].

## Status

**Open.** While microscopic thermodynamically consistent generators exist [@dann2018timedependent] and numerical optimal
control demonstrates enhanced reachability and noisy gate mitigation in concrete models [@kallush2022controlling;
@aroch2025thermally], general necessary and sufficient controllability criteria for dynamical maps $\Lambda_f$ under
thermodynamically consistent dissipation remain unknown [@koch2022roadmap].
