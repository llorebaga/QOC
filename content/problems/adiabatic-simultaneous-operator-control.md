---
title: Simultaneous operator controllability of quantum ensembles via adiabatic protocols
question: >-
  Can adiabatic and inertial geometric mechanisms (such as conical eigenvalue intersections) — which achieve robust
  simultaneous state transfer across a continuum of quantum systems — be extended to full simultaneous unitary operator
  controllability (robust gate synthesis) over an inhomogeneous ensemble?
status: open
topics: [adiabatic-passage, robust-optimal-control, gate-synthesis, controllability]
posed_by:
  - key: koch2022roadmap
    where: Section 2.2.5 ("Simultaneous controllability"). After reviewing simultaneous adiabatic state controllability
      via conical eigenvalue intersections and the inertial theorem, the authors explicitly state that how to extend
      these ideas to obtain simultaneous operator controllability is an open question.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a continuum ensemble of $n$-level quantum systems parameterized by an unknown (or spatially varying) static
parameter $\sigma \in \Sigma \subset \mathbb{R}^d$ (for example, inhomogeneous Larmor frequencies, Rabi-field
amplitudes, or coupling strengths), driven simultaneously by a single shared control vector $u(t) = (u_1(t), \dots, u_m(t))$:

$$i\frac{\partial}{\partial t} U_\sigma(t) = H(\sigma, u(t))\, U_\sigma(t), \qquad U_\sigma(0) = I, \qquad \sigma \in \Sigma.$$

An ensemble is **simultaneously state-controllable** if, for any initial state $|\psi_0\rangle$ and target state map
$\sigma \mapsto |\psi_{\mathrm{targ}}(\sigma)\rangle$ (in particular, a uniform target $|\psi_{\mathrm{targ}}\rangle$
independent of $\sigma$), there exists a shared control $u(t)$ steering $U_\sigma(T)|\psi_0\rangle$ arbitrarily close
to $|\psi_{\mathrm{targ}}(\sigma)\rangle$ uniformly over $\sigma \in \Sigma$. It is **simultaneously operator-controllable**
if the full unitary propagator $U_\sigma(T) \in \mathrm{SU}(n)$ can be driven arbitrarily close to a target unitary
$U_{\mathrm{targ}} \in \mathrm{SU}(n)$ uniformly over $\sigma \in \Sigma$.

**Question.** Given a parameter-dependent Hamiltonian $H(\sigma, u(t))$ on a compact parameter domain $\Sigma$, can
[[adiabatic-passage|adiabatic]] mechanisms (such as slowly steered paths encircling conical intersections of eigenvalues)
or generalized **inertial** adiabatic constructions be extended from simultaneous *state* transfer to simultaneous
*operator* controllability — synthesizing arbitrary $\sigma$-independent target gates $U_{\mathrm{targ}} \in \mathrm{SU}(n)$
uniformly across the ensemble [@koch2022roadmap]?

## Why it matters

[[gate-synthesis|Universal quantum gate synthesis]] in NMR, spin ensembles, trapped ions, neutral atoms, and
superconducting processors requires high-fidelity unitary operations that are insensitive to static parameter
dispersion — not merely state-to-state population transfer, which leaves relative phases unconstrained.
Adiabatic protocols are prized in [[robust-optimal-control|robust optimal control]] because their geometric robustness
avoids fine-tuned pulse amplitudes and frequencies. However, while adiabatic following naturally tracks individual
instantaneous eigenstates across an ensemble, implementing a full unitary operator $U_{\mathrm{targ}}$ requires
simultaneously controlling the *relative dynamical and geometric phases* accumulated between all eigenstates uniformly
over $\sigma \in \Sigma$ — a much harder obstruction [@koch2022roadmap].

## Known results

**Simultaneous adiabatic state controllability via conical intersections.** Augier, Boscain, and Sigalotti proved that
a continuum ensemble of finite-dimensional quantum systems can be steered simultaneously from one eigenstate to another
using adiabatic trajectories that wind around **conical intersections** (codimension-2 eigenvalue crossings) in the
control–parameter space [@augier2018adiabatic]. By varying controls slowly on a timescale $T = O(\varepsilon^{-1})$,
uniform state-transfer error $O(\sqrt{\varepsilon})$ is achieved across the continuum ensemble, with topological
robustness inherited from the spectral monodromy around the intersection. Subsequent work extended adiabatic
controllability of qubit ensembles even down to a single scalar control field [@robin2022ensemble].

**The inertial theorem beyond the strict adiabatic limit.** Dann and Kosloff formulated the **inertial theorem**,
generalizing the adiabatic theorem to slowly *accelerated* time-dependent generators: a system tracks the instantaneous
eigenoperators of an explicit dynamical invariant (rather than the instantaneous Hamiltonian alone), allowing fast,
non-adiabatic driving with controlled fidelity [@dann2021inertial]. As noted in the 2022 QOC Roadmap, combining conical
intersections with inertial tracking broadens the class of systems admitting simultaneous state controllability
[@koch2022roadmap].

**Non-adiabatic robust gate synthesis.** Outside purely adiabatic/inertial schemes, robust single-qubit and multi-level
unitary gates over parameter uncertainties can be constructed via perturbative single-shot shaped pulses
[@daems2013singleshot], inverse geometric optimization of error-curve trajectories [@dridi2020inverse], composite pulse
sequences, or numerical ensemble optimal control. These methods achieve high-order cancellation of local parameter
deviations around a nominal operating point, but rely on perturbative or geometric curve-closing cancellations rather
than global adiabatic/inertial following over broad continuous intervals $\Sigma$.

**The phase-locking obstruction for adiabatic operators.** In an adiabatic evolution $U_\sigma(T) \approx
\sum_k e^{i(\gamma_k(\sigma) + \phi_k(\sigma))} |\phi_k(\sigma, T)\rangle\langle\phi_k(\sigma, 0)|$, even if every
eigenstate $|\phi_k(\sigma, t)\rangle$ is transported identically for all $\sigma \in \Sigma$, the dynamical phases
$\phi_k(\sigma) = -\int_0^T E_k(\sigma, u(t))\,dt$ scale with $T$ and vary with $\sigma$, generically dephasing
superpositions across the ensemble. Canceling dynamical-phase dispersion simultaneously with eigenstate transport —
without destroying the adiabatic condition or restricting to special degenerate (holonomic) subspaces — remains open
[@koch2022roadmap].

## Status

**Open.** Adiabatic conical-intersection protocols [@augier2018adiabatic; @robin2022ensemble] and the inertial theorem
[@dann2021inertial] establish simultaneous *state* controllability for broad classes of ensembles, while perturbative
and inverse-geometric pulse shaping achieve local robust gates [@daems2013singleshot; @dridi2020inverse]. A general
adiabatic or inertial construction achieving full simultaneous *operator* controllability over a continuum ensemble
remains an open problem [@koch2022roadmap].
