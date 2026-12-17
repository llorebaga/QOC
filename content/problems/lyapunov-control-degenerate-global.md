---
title: Global convergence of quantum Lyapunov control for degenerate and non-generic systems
question: >-
  For a finite-dimensional closed or open quantum system whose drift Hamiltonian has degenerate energy levels or
  degenerate Bohr frequencies — or whose control coupling graph is not fully connected — can one design explicit,
  smooth, state-feedback Lyapunov control laws with guaranteed global (or almost-global) asymptotic convergence to an
  arbitrary target state or unitary, rather than trapping trajectories in enlarged LaSalle invariant sets?
status: partial
topics: [lyapunov-control, state-preparation, controllability]
posed_by:
  - key: mirrahimi2005lyapunov
    where: >-
      Sections 3 and 4 (Automatica 41, 1987–1994). Proves asymptotic convergence of Lyapunov-based trajectory design for
      finite-dimensional Schrödinger equations under strict non-degeneracy ("strongly regular") assumptions on the drift
      spectrum and direct coupling to the target eigenstate, leaving degenerate and non-generic spectra open.
  - key: wang2010lyapunov
    where: >-
      Section 1 and Conclusion (IEEE Trans. Autom. Control 55, 2259–2270). Reviews and analyzes the convergence of quantum
      Lyapunov control when the drift Hamiltonian is degenerate or the coupling structure violates full connectedness,
      showing that targets lose asymptotic stability and large LaSalle invariant sets can trap trajectories, leaving a
      general constructive stabilization theory open.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a closed $N$-level quantum system driven by $m$ real control fields,

$$i\,\dot{\psi}(t) = \left(H_0 + \sum_{k=1}^{m} u_k(t)\, H_k\right) \psi(t), \qquad \psi(t) \in \mathbb{C}^N,\quad \|\psi(t)\| = 1,$$

where the goal is to steer $\psi(t)$ to a target state $|\psi_f\rangle$ (up to global phase) — most commonly an
eigenstate $|\phi_j\rangle$ of $H_0$, or more generally a target trajectory $|\psi_f(t)\rangle$ solving the free or
reference dynamics.

In **[[lyapunov-control|quantum Lyapunov control]]**, one chooses a smooth, positive-semidefinite Lyapunov function
$V(\psi) \ge 0$ attaining zero only at the target equivalence class — for instance the Hilbert–Schmidt state distance
$V_1(\psi) = \frac{1}{2}\big(1 - |\langle \psi_f | \psi \rangle|^2\big)$ or an imaginary-distance/observable-based
Lyapunov function $V_2(\psi) = \langle \psi | P | \psi \rangle$ with $[P, H_0] = 0$ — and selects a feedback law
$u_k(\psi)$ such that $\dot{V}(\psi) \le 0$ along all solutions (e.g., $u_k(\psi) = -\kappa_k\, \mathrm{Im}\big[\langle
\psi_f | \psi \rangle \langle \psi | H_k | \psi_f \rangle\big]$ with $\kappa_k > 0$) [@mirrahimi2005lyapunov;
@kuang2008lyapunov; @wang2010lyapunov]. (In open-loop applications, this closed-loop ODE is integrated offline on a
classical computer to generate an explicit smooth waveform $u_k(t)$.)

By LaSalle's invariance principle, every trajectory converges to the largest invariant set $\mathcal{I} \subset
\{\psi : \dot{V}(\psi) = 0\}$. Under generic, non-degenerate assumptions, $\mathcal{I}$ collapses to the target state
plus the measure-zero orthogonal subspace $\{\psi : \langle \psi_f | \psi \rangle = 0\}$. When $H_0$ is **degenerate**
(equal eigenvalues $\lambda_\alpha = \lambda_\beta$) or has **degenerate transition frequencies** ($\lambda_\alpha -
\lambda_j = \lambda_\beta - \lambda_j$, or $\lambda_\alpha - \lambda_\beta = \lambda_\gamma - \lambda_\delta$ — as in
harmonic oscillators, symmetric spin chains, and Rydberg/molecular ladders), or when $H_k$ does not directly couple
$|\phi_j\rangle$ to every other eigenstate, $\mathcal{I}$ expands dramatically to contain limit cycles and
non-target superpositions [@mirrahimi2005lyapunov; @kuang2008lyapunov; @wang2010lyapunov].

**Question.** Given an arbitrary (not necessarily strongly regular) finite-dimensional system $(H_0, \{H_k\})$ that is
pure-state [[controllability|controllable]], under what necessary and sufficient conditions can one construct an
explicit, smooth, bounded Lyapunov feedback law (static, implicit, or time-varying) guaranteeing almost-global
asymptotic convergence to a specified target eigenstate, superposition, or unitary — and what are the corresponding
convergence rates (exponential versus algebraic) [@beauchard2007implicit; @wang2010lyapunov]?

## Why it matters

Unlike iterative optimal-control solvers such as GRAPE or Krotov — which optimize over a fixed horizon $T$ and can stall
in slow regions or require repeated forward–backward sweeps — Lyapunov control synthesizes smooth, low-amplitude
pulses in a single forward integration at minimal computational cost, and directly underpins real-time coherent or
measurement-based stabilization for [[state-preparation]]. Yet nearly every physically symmetric quantum system —
harmonic oscillators, degenerate Zeeman or hyperfine manifolds, symmetric multi-qubit registers, and equispaced
anharmonic ladders — violates the non-degeneracy hypotheses of the classical convergence theorems [@kuang2008lyapunov;
@wang2010lyapunov].

## Known results

**Non-degenerate convergence theorems.** Mirrahimi, Rouchon, and Turinici proved that for an eigenstate target
$|\phi_j\rangle$ of $H_0$ (with a single control $H_1$), the standard Lyapunov feedback converges to $|\phi_j\rangle$
from almost all initial states provided $H_0$ satisfies the non-degeneracy condition
$|\lambda_\alpha - \lambda_j| \neq |\lambda_\beta - \lambda_j|$ for $\alpha \neq \beta$ and $H_1$ couples
$|\phi_j\rangle$ directly to every other eigenstate ($\langle \phi_\alpha | H_1 | \phi_j \rangle \neq 0$)
[@mirrahimi2005lyapunov]. Kuang and Cong systematically classified the LaSalle invariant sets for the three standard
Lyapunov functions (state-distance, Hilbert–Schmidt, and average-energy/observable forms), deriving explicit
sufficient conditions under both non-degenerate and certain *weakly* degenerate spectra [@kuang2008lyapunov].

**Implicit Lyapunov control.** To handle degenerate systems where a fixed constant bias cannot be retained at the
target, Beauchard, Coron, Mirrahimi, and Rouchon introduced **implicit Lyapunov control** [@beauchard2007implicit].
Rather than targeting an eigenstate of the bare $H_0$, they add a slowly varying control offset $\gamma(\psi) H_1$
(defined implicitly via $\gamma(\psi) = \theta\big(1 - |\langle \psi | \phi_{k,\gamma(\psi)} \rangle|^2\big)$) that
temporarily breaks the degeneracy of $H_0 + \gamma H_1$ while the state is away from the target and vanishes smoothly
as $\psi \to |\phi_k\rangle$. This yields almost-global asymptotic stabilization whenever $H_0 + \gamma H_1$ becomes
non-degenerate and directly connected for small $\gamma > 0$ [@beauchard2007implicit].

**Beyond strong regularity and exact characterizations.** Wang and Schirmer investigated the failure modes of Lyapunov
control for non-generic and degenerate systems, analyzing systems whose coupling graph is sparse (such as a linear
chain where $\langle \phi_\alpha | H_1 | \phi_j \rangle = 0$ for $|\alpha - j| > 1$) or whose transition frequencies are
degenerate [@wang2010lyapunov]. Even when the system is fully controllable, they showed that standard Lyapunov targets
can fail to be asymptotically stable and that implicit/perturbation tricks can leave behind higher-order invariant
submanifolds or fail to resolve persistent symmetries (or require exponentially slow switching when the degeneracy is
not lifted at first order).

**What remains open.** A complete, unified constructive theorem covering arbitrary controllable systems $(H_0, \{H_k\})$
— including persistent symmetries not broken at first order by $H_0 + \gamma H_1$, non-eigenstate target trajectories
(arbitrary superpositions and unitary gates on $SU(N)$), convergence-rate guarantees near center manifolds, and general
open-system Lindblad dynamics where unitary Lyapunov laws compete with dissipation — remains open
[@beauchard2007implicit; @wang2010lyapunov].

## Status

**Partial progress.** Almost-global convergence is proved for strongly regular, directly coupled systems
[@mirrahimi2005lyapunov; @kuang2008lyapunov], and implicit Lyapunov control resolves degeneracies that are broken by a
small constant perturbation $H_0 + \gamma H_1$ [@beauchard2007implicit]. General explicit convergence guarantees and
rates for arbitrary degenerate, sparsely coupled, or symmetry-constrained controllable systems — as well as general
non-eigenstate and unitary-gate targets — remain open [@wang2010lyapunov].
