---
title: Global optimality and tractability of coherent quantum LQG feedback control
question: >-
  For a linear quantum stochastic system coupled to an all-optical or bosonic coherent feedback controller, can the
  globally optimal coherent quantum Linear-Quadratic-Gaussian (LQG) controller be computed reliably and efficiently —
  and what is the computational complexity of solving this non-convex physically realizable synthesis problem?
status: open
topics: [linear-quantum-systems, feedback-control, photonics]
posed_by:
  - key: nurdin2009lqg
    where: Section 4, Problem 2 (Coherent quantum LQG control). Formulates the synthesis of a physically realizable
      linear quantum controller minimizing an infinite-horizon quadratic cost; shows that the canonical commutation
      relation constraints make the problem non-convex and break the classical separation principle, solving it only
      heuristically via rank-constrained alternating projections.
  - key: vladimirov2013filtering
    where: Section I (Introduction). Notes that coherent quantum LQG control — and even its open-loop special case,
      coherent quantum mean-square filtering — remains an open problem due to the nonlinear quadratic physical
      realizability constraints on the controller state-space matrices.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a [[linear-quantum-systems|linear quantum stochastic system]] (such as an optical cavity network,
optomechanical resonator, or parametric amplifier) whose quadrature operators $x(t)$ satisfy canonical commutation
relations (CCRs) $[x(t), x(t)^\top] = 2i\,\Theta$ and evolve according to linear quantum stochastic differential
equations (QSDEs) driven by bosonic vacuum noise fields $w(t)$:

$$dx(t) = A x(t)\,dt + B\,du(t) + B_w dw(t), \qquad dy(t) = C x(t)\,dt + D_w dw(t).$$

In **coherent** (measurement-free) [[feedback-control|feedback control]], the plant output field $y(t)$ is fed directly
into another quantum system — a linear quantum controller with internal quadratures $\xi(t)$ satisfying
$[\xi(t), \xi(t)^\top] = 2i\,\Theta_K$, driven by input fields $dw_K(t)$ (comprising $dy(t)$ and auxiliary vacuum noise)
with Itô table $[dw_K, dw_K^\top] = 2i\,J_K\,dt$, and evolving as $d\xi = A_K \xi\,dt + B_K\,dw_K$ with quantum output
field $du = C_K \xi\,dt + D_K\,dw_K$ satisfying $[du, du^\top] = 2i\,J_{\mathrm{out}}\,dt$. This output feeds back
coherently into the plant without projective measurement or classical signal conversion
[@nurdin2009lqg; @petersen2016linear; @nurdin2017linear].

The **coherent quantum LQG problem** seeks a physically realizable controller $(A_K, B_K, C_K, D_K)$ minimizing the
infinite-horizon quadratic cost over the plant state and controller output signal $\beta_u(t) = C_K \xi(t)$ (excluding
singular quantum white-noise feedthrough),

$$J = \lim_{T\to\infty} \frac{1}{T} \int_0^T \langle z(t)^\top z(t) \rangle\,dt, \qquad z(t) = C_z x(t) + D_z \beta_u(t),$$

subject to the **physical realizability** constraints guaranteeing that the controller itself preserves the CCRs of an
open bosonic quantum system [@james2008hinf; @nurdin2009lqg]:

$$A_K \Theta_K + \Theta_K A_K^\top + B_K J_K B_K^\top = 0, \qquad B_K J_K D_K^\top = -\Theta_K C_K^\top, \qquad D_K J_K D_K^\top = J_{\mathrm{out}}.$$

**Question.** Given a stabilizable linear quantum plant and quadratic cost matrices:

1. Does there exist a systematic, provably **globally optimal** synthesis algorithm (or convex reformulation /
   certificate) for coherent quantum LQG control — and for its special case, coherent quantum mean-square filtering —
   rather than local heuristics?
2. What is the exact computational complexity of computing a globally $\epsilon$-optimal physically realizable
   coherent LQG controller of fixed order [@nurdin2009lqg; @vladimirov2013filtering]?

## Why it matters

In classical control theory, the LQG problem is the cornerstone of optimal feedback: the separation principle splits it
into two decoupled, convex algebraic Riccati equations (Kalman filter + LQR regulator) solved globally in polynomial
time. In quantum [[photonics|photonics]], optomechanics, and superconducting microwave networks, coherent feedback
avoids measurement back-action and detector inefficiency, and can strictly outperform optimal measurement-based LQG
feedback for tasks such as cooling quantum oscillators near their ground state [@hamerly2012cooling; @hamerly2013lqg].
Because the physical realizability equations couple $(A_K, B_K, C_K)$ quadratically and non-convexly, coherent quantum
LQG lacks both a separation principle and a global solver — leaving a foundational gap in [[linear-quantum-systems|linear
quantum systems theory]] [@nurdin2009lqg; @petersen2016linear; @nurdin2017linear].

## Known results

**Contrasting tractability of coherent $H^\infty$ control.** James, Nurdin, and Petersen established the physical
realizability conditions for linear quantum systems and proved that the **coherent quantum $H^\infty$** synthesis
problem reduces to a pair of coupled algebraic Riccati equations / inequalities — making robust $H^\infty$ disturbance
attenuation tractable [@james2008hinf]. By contrast, replacing the $H^\infty$ norm with the $H_2$ / LQG quadratic cost
destroys this reduction [@nurdin2009lqg].

**Non-convexity and heuristic local solvers.** Nurdin, James, and Petersen recast coherent quantum LQG as a
rank-constrained linear matrix inequality (LMI) problem and introduced an alternating-projections heuristic that finds
good low-order coherent controllers but offers no guarantee of global optimality or convergence [@nurdin2009lqg].
Hamerly and Mabuchi demonstrated concrete optical-cavity and optomechanical cooling regimes where coherent feedback
beats optimal measurement-based LQG, while highlighting the analytical intractability of optimizing over all physically
realizable coherent controllers [@hamerly2012cooling; @hamerly2013lqg].

**First-order optimality conditions, homotopy, and evolutionary methods.** Vladimirov and Petersen derived exact
first-order optimality conditions (coupled algebraic Lyapunov and quasi-Riccati equations) via Fréchet differentiation
over the manifold of physically realizable systems — both for coherent quantum filtering [@vladimirov2013filtering] and
for full closed-loop LQG synthesis — and developed homotopy / continuation algorithms using discounted performance
criteria to trace stationary points [@vladimirov2021homotopy]. More recently, Song et al. applied evolutionary
optimization (differential evolution) directly on the parameterized physical-realizability manifold to outperform prior
gradient and alternating-projection baselines on benchmark plants [@song2026coherentlqg].

**What remains open.** None of these approaches provides a global optimality certificate, a convex relaxation proved
tight, or a computational complexity classification (e.g., NP-hardness versus polynomial-time solvability) for
general coherent quantum LQG synthesis or coherent quantum filtering [@nurdin2009lqg; @vladimirov2013filtering].

## Status

**Open.** Although first-order necessary conditions [@vladimirov2013filtering], rank-constrained alternating
projections [@nurdin2009lqg], homotopy continuation [@vladimirov2021homotopy], and evolutionary heuristics
[@song2026coherentlqg] can compute high-performing local solutions, global optimality guarantees, exact structural
characterizations (comparable to classical Riccati theory), and complexity bounds for coherent quantum LQG control
remain open.
