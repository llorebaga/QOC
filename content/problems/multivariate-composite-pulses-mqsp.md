---
title: Characterizing achievable multivariate composite pulses and multivariable quantum signal processing
question: >-
  Which multivariable Laurent polynomials $P(z_1, \dots, z_m)$ can be synthesized by a multivariable quantum signal
  processing (M-QSP) or multivariate composite-pulse sequence of fixed length, and how can one efficiently decide
  existence and construct a valid complementary polynomial $Q$ and phase sequence from $P$ alone?
status: partial
topics: [composite-pulses, robust-optimal-control, pulse-parametrization, gate-synthesis]
posed_by:
  - key: low2016qsp
    where: Section V (Conclusion, Phys. Rev. X 6, 041067). After completely characterizing single-variable equiangular
      composite pulses (quantum signal processing), asks how to generalize the exact polynomial characterization to
      simultaneous multi-parameter error suppression (e.g., amplitude and detuning errors together).
  - key: rossi2022mqsp
    where: Section 2, Theorem 2.3 and Conjecture 2.1 (Quantum 6, 811). Formulates multivariable quantum signal
      processing (M-QSP) and conjectures necessary and sufficient algebraic conditions for a polynomial pair $(P, Q)$
      to be realizable by a finite phase sequence.
  - key: mori2024mqsp
    where: Sections 4–5 (Quantum 8, 1512). Shows that even strengthened versions of the Rossi–Chuang algebraic
      conditions are not sufficient for M-QSP realizability, highlighting the open problem of finding a complete
      characterization.
  - key: ito2026mqsp
    where: Section 5 (Discussion, Quantum 10, 2102). Solves the constructive decision problem for a given *pair*
      $(P, Q)$ in polynomial time, and explicitly leaves open (i) a closed-form algebraic characterization, (ii) the
      complementary-polynomial completion problem given only $P$, and (iii) numerically stable phase synthesis.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

In single-qubit [[composite-pulses|composite pulse]] design and **quantum signal processing (QSP)**, an interleaved
sequence of signal rotations $W(a) = e^{i \arccos(a) X}$ (encoding a single unknown parameter $a$, such as a pulse-area
scaling error) and programmable $Z$-axis control phases $\Phi = (\phi_0, \dots, \phi_d)$ produces an $\mathrm{SU}(2)$
operator whose entries are univariate polynomials $P(a), Q(a)$ satisfying the unitarity identity
$|P(a)|^2 + (1 - a^2)|Q(a)|^2 = 1$ [@low2014composite; @low2016qsp]. In this single-variable setting, the exact class of achievable polynomials is completely characterized: every polynomial
$P_{\mathrm{Re}}(a) \in \mathbb{R}[a]$ of degree $\le d$ and parity $d \bmod 2$ satisfying $|P_{\mathrm{Re}}(a)| \le 1$
on $[-1, 1]$ can be realized as $\mathrm{Re}\,P(a)$ for a valid QSP pair $(P, Q)$ (via the Fejér–Riesz spectral
factorization theorem) with an efficiently computable phase sequence $\Phi$ [@low2016qsp] (whereas specifying the full
complex $P(a)$ additionally requires $|P(a)| \ge 1$ for $|a| \ge 1$ and, for even $d$, $P(ix)P^*(ix) \ge 1$ for all
$x \in \mathbb{R}$).

When a quantum gate must simultaneously compensate **multiple independent parameters** — such as pulse-amplitude error
and off-resonance detuning, or commuting multivariable signal oracles $W(z_1), \dots, W(z_m)$ with $z_j = e^{i\theta_j}
\in \mathbb{T}$ — one arrives at **multivariable quantum signal processing (M-QSP)** [@rossi2022mqsp]:

$$U(\Phi, s; z_1, \dots, z_m) = e^{i\phi_0 Z} \prod_{k=1}^{L} \Big[ W(z_{s_k})\, e^{i\phi_k Z} \Big] = \begin{pmatrix} P(z) & i Q(z) \\ i Q^*(z) & P^*(z) \end{pmatrix},$$

where $s = (s_1, \dots, s_L) \in \{1, \dots, m\}^L$ specifies which signal rotation acts at each step, and $P, Q \in
\mathbb{C}[z_1^{\pm 1}, \dots, z_m^{\pm 1}]$ are multivariate Laurent polynomials.

**Question.** For $m \ge 2$ variables:

1. **Algebraic characterization.** Is there a clean, closed-form necessary and sufficient algebraic criterion characterizing
   which pairs $(P, Q)$ — and which individual target polynomials $P(z_1, \dots, z_m)$ — are achievable by a finite
   M-QSP sequence?
2. **Polynomial completion.** Given *only* a desired response polynomial $P(z_1, \dots, z_m)$ (the natural control
   specification in [[robust-optimal-control|robust composite pulse]] design), can one decide efficiently whether a
   valid complementary polynomial $Q$ and phase sequence $(\Phi, s)$ exist, and construct them in a numerically stable
   manner [@mori2024mqsp; @ito2026mqsp]?

## Why it matters

Composite pulses are a workhorse of [[robust-optimal-control|robust optimal control]] in NMR, trapped ions, neutral
atoms, and superconducting qubits, and QSP provides their unified [[pulse-parametrization|analytic parametrization]] as
well as the backbone of quantum singular value transformation (QSVT) algorithms [@low2014composite; @low2016qsp].
Univariate QSP solves single-error robustness completely, because univariate positive trigonometric polynomials always
factor via Fejér–Riesz. In two or more variables, the Fejér–Riesz theorem *fails*: a non-negative multivariate
polynomial $1 - |P(z_1, z_2)|^2$ need not be a sum of squares of a single polynomial $|Q(z_1, z_2)|^2$, obstructing
both multivariate [[gate-synthesis|robust gate design]] (simultaneous amplitude + detuning suppression) and
multivariable quantum algorithms [@rossi2022mqsp; @mori2024mqsp; @ito2026mqsp].

## Known results

**Complete univariate solution.** Low, Yoder, and Chuang solved the single-variable composite-pulse synthesis problem
completely, establishing necessary and sufficient polynomial conditions for resonant equiangular composite gates
(QSP) and proving optimal query/length scaling for arbitrarily accurate single-parameter error suppression
[@low2014composite; @low2016qsp].

**Refutation of the Rossi–Chuang M-QSP conjecture.** Rossi and Chuang formulated M-QSP and conjectured (Conjecture 2.1)
a set of natural degree, parity, and unitarity conditions on $(P, Q)$ to be necessary and sufficient for realizability
[@rossi2022mqsp]. Németh et al. refuted this conjecture by exhibiting an explicit degree-$(2, 2)$ bivariate counterexample
satisfying every hypothesized condition yet unrealizable by any M-QSP phase sequence [@nemeth2023mqsp]. Mori, Mizuta,
and Fujii independently analyzed the obstruction and proved that even adding further algebraic constraints leaves the
characterization strictly incomplete, demonstrating that the failure of multivariable Fejér–Riesz factorization creates
genuinely subtle realizability barriers [@mori2024mqsp].

**Sufficient conditions for generalized ansätze.** Laneve and Wolf studied multivariable polynomials achievable via
QSP and derived explicit sufficient algebraic conditions for constructing inhomogeneous multivariate polynomials
[@laneve2025mqsp].

**Polynomial-time decision for pairs $(P, Q)$.** A major breakthrough came from Ito, Mori, Sakamoto, Mizuta, and Fujii,
who introduced `M-QSP-CDA`: a polynomial-time constructive decision algorithm that, given *both* $P$ and $Q$, decides
exact M-QSP realizability and outputs the phase sequence $(\Phi, s)$ whenever one exists [@ito2026mqsp]. Crucially,
however, `M-QSP-CDA` requires the full pair $(P, Q)$ as input; it does not resolve the **complementary-polynomial
completion problem** (finding $Q$ from $P$ alone), does not yield a closed-form algebraic characterization of the
achievable set, and leaves numerically stable floating-point synthesis open [@ito2026mqsp].

## Status

**Partial progress.** Exact polynomial-time realizability testing and construction for a specified pair $(P, Q)$ is now
solved [@ito2026mqsp], and sufficient constructions exist for subclasses of multivariate polynomials [@laneve2025mqsp],
while the original algebraic conjecture of Rossi and Chuang is refuted [@nemeth2023mqsp; @mori2024mqsp]. Finding a
complete algebraic characterization, solving the complementary-polynomial completion problem from $P$ alone, and
developing numerically stable multivariate pulse synthesis remain open [@ito2026mqsp].
