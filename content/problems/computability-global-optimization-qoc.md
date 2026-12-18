---
title: Computability and certified global optimization complexity of quantum optimal control
question: >-
  Which classes of quantum optimal control problems admit certified globally optimal solutions in computable (or
  polynomial) time — and where does the exact boundary lie between Turing-uncomputable digitized control,
  real-number-computable polynomial optimization hierarchies (QCPOP), and tractable finite-dimensional instances?
status: partial
topics: [polynomial-optimization, control-complexity, control-landscapes, problem-formulation]
posed_by:
  - key: bondar2020uncomputability
    where: Main results and Discussion (Sci. Rep. 10, 1195). Proves that deciding attainability of a target expectation
      value in digitized quantum optimal control is Turing-uncomputable in general (and NP-hard already for two
      bosonic modes), while leaving open the exact algorithmic solvability and complexity boundaries of restricted
      subclasses.
  - key: bondar2025qcpop
    where: Section V.B ("Computability of quantum control", Phys. Rev. Research 7, 043202). Establishes computability of
      continuous-time quantum optimal control in the real-number Blum–Shub–Smale model via polynomial optimization
      relaxations, while leaving open Turing bit-complexity guarantees and the scaling of moment–SOS relaxation orders
      for large and open systems.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a [[problem-formulation|quantum optimal control problem]] on a Hilbert space $\mathcal{H}$ with drift and
control Hamiltonians $H_0, H_1, \dots, H_m$, initial state $\rho_0$, target observable $O$ (or target unitary $U_{\mathrm{targ}}$),
and control space $\mathcal{U}$ (either continuous-amplitude bounded waveforms $u_j \in L^\infty([0, T], [-u_{\max}, u_{\max}])$
or digitized / discrete-valued pulse sequences):

$$J^* = \sup_{u \in \mathcal{U}} \mathrm{Tr}\!\big[\rho_u(T)\, O\big].$$

While local gradient methods (GRAPE, Krotov) are ubiquitous in practice, they can get stuck in suboptimal local
extrema whenever constraints or symmetry breaking introduce [[control-landscapes|landscape traps]]. A deeper
foundational question concerns **decidability and global optimization complexity**: given $(H_0, \{H_j\}, \rho_0, O,
T)$ and a target threshold $\alpha$, can an algorithm decide whether $J^* \ge \alpha$ and compute a **certified global
optimum** $J^*$ to additive error $\varepsilon$?

**Question.** Across closed and open, finite- and infinite-dimensional quantum control problems:

1. What is the exact boundary between Turing-uncomputable, NP-hard, and efficiently solvable subclasses as a function of
   Hilbert-space structure (finite-dimensional vs. bosonic), control parametrization (digitized vs. continuous), and
   dissipation [@bondar2020uncomputability; @pechen2023environment]?
2. For finite-dimensional continuous-time problems cast as [[polynomial-optimization|quantum control via polynomial
   optimization (QCPOP)]], what are the worst-case Turing bit-complexity and minimal moment–sum-of-squares (SOS)
   relaxation order $r(\varepsilon, n)$ required to certify global $\varepsilon$-optimality [@bondar2025qcpop]?

## Why it matters

Decidability and [[control-complexity|computational complexity]] draw the hard line between what any classical optimizer
can certify in principle and where heuristics are unavoidable. In finite-dimensional closed systems without amplitude
constraints, checking *qualitative* controllability via the Lie algebra rank condition (LARC) is straightforward and
computable. Yet checking *quantitative* optimal reachability under realistic pulse constraints — and certifying that no
better pulse exists — is vastly harder. Answering how global moment–SOS relaxations scale determines whether certified
global optimization can extend beyond few-qubit gates to multi-qubit circuits and noisy open systems
[@bondar2020uncomputability; @bondar2025qcpop; @baladagaggioli2025gates].

## Known results

**Turing uncomputability and NP-hardness of digitized QOC.** Bondar and Pechen proved that deciding whether a target
expectation value is attainable in digitized quantum optimal control — where control amplitudes are drawn from a finite
or integer set — is **Turing uncomputable** (undecidable, even up to approximation) by encoding Hilbert's tenth problem
(existence of integer roots of arbitrary Diophantine equations) into the evolution of a nine-mode bosonic system with
polynomial observables [@bondar2020uncomputability]. Even restricting to just two bosonic modes with a Kerr-type
observable makes the decision problem **NP-hard**. Pechen subsequently extended uncomputability considerations to
environment-assisted (incoherent) quantum control settings [@pechen2023environment].

**Computability in the real-number model via polynomial optimization (QCPOP).** By contrast, for finite-dimensional
continuous-time control problems with bounded polynomial or trigonometric pulse bases, Bondar et al. formulated
**quantum control via polynomial optimization (QCPOP)** — encoding Schrödinger or Lindblad dynamics through polynomial
constraints (using Magnus/Chebyshev or time-discretized unitary constraints) and applying the Lasserre
moment–sum-of-squares semidefinite programming (SDP) hierarchy [@bondar2025qcpop]. They proved that this continuous
formulation is **computable in the real-number Blum–Shub–Smale (BSS) model** and produces monotonically tightening
certified upper bounds on $J^*$ that converge to the global optimum as the relaxation order grows.

**Certified global unitary gate synthesis.** Building on the polynomial-optimization paradigm, Balada Gaggioli et al.
applied sparsity-exploiting moment–SOS hierarchies directly to unitary gate synthesis, demonstrating certified globally
optimal (and near-globally optimal) pulses for single- and two-qubit gates where standard local optimizers can exhibit
multi-start spread [@baladagaggioli2025gates].

**Open gaps.** Although BSS computability and asymptotic convergence of moment–SOS relaxations are proved
[@bondar2025qcpop], the required relaxation order and SDP matrix size grow rapidly with system dimension $n$ and pulse
duration $T$. Rigorous worst-case Turing bit-complexity bounds (accounting for SDP conditioning and precision), sharp
characterizations of sparsity-preserving subclasses with bounded relaxation order, and the precise computability
boundary for constrained finite-dimensional or dissipative control problems remain open [@bondar2020uncomputability;
@bondar2025qcpop].

## Status

**Partial progress.** Digitized bosonic QOC is proved Turing-uncomputable (and NP-hard for two modes)
[@bondar2020uncomputability], while continuous finite-dimensional QOC is proved BSS-computable with converging
moment–SOS certificates [@bondar2025qcpop; @baladagaggioli2025gates]. Sharp complexity classifications for restricted
subclasses, Turing bit-complexity bounds, and tight relaxation-order scaling for scalable certified global optimization
remain open [@bondar2020uncomputability; @bondar2025qcpop].
