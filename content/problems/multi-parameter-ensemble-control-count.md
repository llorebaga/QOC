---
title: Minimal number of controls for multi-parameter ensemble controllability
question: >-
  For a continuous ensemble of finite-dimensional quantum systems whose Hamiltonian depends on $p \ge 2$ independent
  unknown parameters $\theta \in \Theta \subset \mathbb{R}^p$ (such as Larmor-frequency dispersion together with drive
  amplitude inhomogeneity), what is the minimal number of independent control fields required to achieve uniform
  approximate ensemble controllability?
status: open
topics: [controllability, robust-optimal-control, spins]
posed_by:
  - key: koch2022roadmap
    where: >-
      Sections 2.2.5 and 2.3 (EPJ Quantum Technol. 9, 19). Lists open questions in ensemble controllability, noting that
      for ensembles indexed by two or more unknown parameters the minimal number of controls needed for approximate
      controllability is unknown, alongside when an independent control can be traded for a fixed drift Hamiltonian in
      the infinite-dimensional setting.
  - key: chen2019ensemble
    where: >-
      Section 1 and Concluding Remarks (Math. Control Signals Syst. 31, 1–40). Develops structure theory for ensemble
      controllability over compact parameter spaces and characterizes algebraic obstructions arising from multi-parameter
      dependence and limited control rank.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider a continuum ensemble of non-interacting $d$-level quantum systems parametrized by $\theta = (\theta_1, \dots,
\theta_p)$ lying in a compact set $\Theta \subset \mathbb{R}^p$, all steered simultaneously by the *same* open-loop
control vector $u(t) = \big(u_1(t), \dots, u_m(t)\big) \in \mathbb{R}^m$:

$$\dot{U}(t, \theta) = -i\left(H_0(\theta) + \sum_{k=1}^{m} u_k(t)\, H_k(\theta)\right) U(t, \theta), \qquad
U(0, \theta) = I, \qquad \theta \in \Theta.$$

A canonical physical instance is an inhomogeneous [[spins|spin-1/2]] ensemble in NMR, MRI, or NV-center magnetometry
with simultaneous dispersion in both the Larmor frequency $\omega \in [\omega_{\min}, \omega_{\max}]$ and the
radio-frequency field amplitude $\varepsilon \in [\varepsilon_{\min}, \varepsilon_{\max}]$, so $p = 2$:

$$H(\omega, \varepsilon; t) = \omega\,\sigma_z + \varepsilon\big(u_x(t)\,\sigma_x + u_y(t)\,\sigma_y\big).$$

The ensemble is **approximately (operator) ensemble controllable** (e.g., in $L^\infty(\Theta)$ or $L^2(\Theta)$) if for
every continuous target profile $U_f : \Theta \to SU(d)$ (or target state map $\psi_f : \Theta \to \mathbb{C}^d$) and
every tolerance $\delta > 0$, there exist $T > 0$ and an admissible control $u : [0, T] \to \mathbb{R}^m$ such that
$\sup_{\theta \in \Theta} \|U(T, \theta) - U_f(\theta)\| < \delta$ [@li2006ensemble; @beauchard2010bloch;
@koch2022roadmap].

**Question.** Given a parameter dimension $p \ge 2$ (and system dimension $d \ge 2$), what is the **minimal number of
controls** $m^*(p, d)$ — and what are the corresponding structural conditions on $H_0(\theta)$ and $\{H_k(\theta)\}$ —
for uniform approximate ensemble controllability on $SU(d)$ (or on the state sphere), including when a control field is
replaced by a fixed drift Hamiltonian [@koch2022roadmap]?

## Why it matters

Every experimental quantum hardware platform experiences simultaneous parameter variations — such as static detuning
offsets *and* Rabi-frequency inhomogeneity across a spin ensemble, or qubit frequency drift *and* crosstalk across an
array — which is the mathematical core of [[robust-optimal-control|robust and ensemble optimal control]]. Because
hardware places strict limits on the number of independent control lines (often one or two microwave quadratures, or a
single amplitude-modulated laser), knowing the minimal number of controls distinguishes tasks that are achievable in
principle by clever pulse shaping from tasks that are fundamentally impossible without adding another control axis
[@li2006ensemble; @koch2022roadmap].

## Known results

**The Bloch ensemble with $m = 2$ controls.** Li and Khaneja introduced polynomial approximations of the ensemble Lie
algebra to prove approximate ensemble controllability of the two-parameter Bloch system ($\omega$ and $\varepsilon$
dispersion) using $m = 2$ transverse controls $(u_x, u_y)$ [@li2006ensemble]. Beauchard, Coron, and Rouchon sharpened
the functional-analytic picture for Bloch ensembles with Larmor dispersion ($p = 1$, $m = 2$): the system is *not*
exactly controllable in finite time with $L^2$-bounded controls, yet it is approximately controllable in $L^\infty$ in
finite time and admits explicit asymptotically exact steering to uniform spin-up or spin-down states
[@beauchard2010bloch].

**Single-control and adiabatic results for $p = 1$.** For a single varying parameter, Robin et al. analyzed Bloch
ensemble controllability with only *one* control ($m = 1$) [@robin2022ensemble] (see the companion problem on
[single-control ensemble controllability beyond qubits](../single-control-ensemble/)). Using adiabatic
techniques, Augier, Boscain, and Sigalotti proved ensemble controllability results for spin-$1/2$ systems with slowly
varying controls [@augier2018adiabatic], though extending adiabatic constructions to arbitrary operator profiles in
higher dimensions remains open (see [adiabatic simultaneous operator controllability](../adiabatic-simultaneous-operator-control/)).

**Structure theory and Lie-group generalizations.** Chen established a general Lie-algebraic structure theory for
ensemble controllability, observability, and duality [@chen2019ensemble], and Zhang and Li extended separating-polynomial
and Lie-extension criteria to ensemble control on compact Lie groups such as $SO(n)$ and $SU(n)$ [@zhang2021liegroups].
These frameworks supply sufficient conditions (often assuming $m \ge 2$ controls generating nested brackets that separate
all points of $\Theta$ with non-vanishing homogeneous polynomials), and show that polynomial dependence on $\theta$
can create symmetries or invariant subspaces blocking controllability whenever too few independent directions exist.

**What remains open for $p \ge 2$.** Unlike a single finite-dimensional system (where generically two controls, or a
generic drift plus one control, generate all of $\mathfrak{su}(d)$), an ensemble is infinite-dimensional with a
continuous spectrum of generators. For $p \ge 2$ independent parameters, no general tight lower bound on the minimal
number of controls $m^*(p, d)$ is established — nor is there a complete characterization of when a fixed drift
$H_0(\theta)$ can replace one of the controls without losing the ability to separate all parameters $\theta \in \Theta$
simultaneously [@koch2022roadmap].

## Status

**Open.** Exact sufficient conditions exist for two-parameter Bloch ensembles with $m = 2$ controls [@li2006ensemble]
and for broad classes of multi-control ensembles on Lie groups [@chen2019ensemble; @zhang2021liegroups], while sharp
single-control results cover special $p = 1$ cases [@robin2022ensemble]. Determining the minimal number of controls for
general multi-parameter ($p \ge 2$) quantum ensembles — and the precise role of replacing a control with drift —
remains open [@koch2022roadmap].
