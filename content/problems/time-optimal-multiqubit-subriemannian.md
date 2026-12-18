---
title: Exact time-optimal synthesis of multi-qubit (n ≥ 3) gates under finite couplings
question: >-
  For a system of $n \ge 3$ qubits with fast, arbitrary local single-qubit controls and a fixed drift coupling
  Hamiltonian $H_d$ of bounded strength, what is the exact minimum time $T^*(U_f)$ — and the explicit time-optimal
  control trajectory — required to synthesize an arbitrary target unitary $U_f \in SU(2^n)$?
status: partial
topics: [geometric-control, gate-synthesis, pulse-level-compilation, spins]
posed_by:
  - key: khaneja2001timeoptimal
    where: >-
      Sections III–V (Phys. Rev. A 63, 032308). Solves the time-optimal synthesis of arbitrary two-qubit gates via
      Cartan decomposition of $SU(4)$ modulo $SU(2) \otimes SU(2)$ and sets up the general multi-spin problem.
  - key: khaneja2002subriemannian
    where: >-
      Section VI and Concluding Remarks (Phys. Rev. A 65, 032301). Extends the sub-Riemannian analysis to selected
      three-spin coherence transfers and couplings, while leaving open exact closed-form sub-Riemannian geodesics and
      minimum times for general $n \ge 3$ multi-qubit gates.
  - key: nielsen2006optimal
    where: >-
      Section V (Conclusion, Phys. Rev. A 73, 062323). Reformulates multi-qubit gate synthesis as finding minimal
      geodesics in a penalized Riemannian / sub-Riemannian metric on $SU(2^n)$ and highlights computing exact shortest
      geodesics and gate-synthesis times for general $n$-qubit unitaries as a central open challenge.
added: 2026-12-17
updated: 2026-12-17
review: draft
---

## Statement

Consider $n$ coupled qubits (such as [[spins|nuclear spins]] in NMR or transmons/neutral atoms with fast single-qubit
drives) evolving under

$$\dot{U}(t) = -i\big(H_d + H_{\mathrm{loc}}(t)\big)\, U(t), \qquad U(0) = I,$$

where $H_d$ is a fixed multi-qubit interaction Hamiltonian (for example, nearest-neighbor Ising couplings
$H_d = \sum_{(j,k) \in E} J_{jk}\, \sigma_z^{(j)} \sigma_z^{(k)}$ on a chain or graph $G = (V, E)$), and
$i H_{\mathrm{loc}}(t) \in \mathfrak{k} = \mathfrak{su}(2)^{\oplus n}$ denotes unconstrained, arbitrarily fast local
single-qubit operations.

Because the local subgroup $K = SU(2)^{\otimes n}$ can be traversed in negligible time, the minimum time $T^*(U_f)$ to
implement a target gate $U_f \in SU(2^n)$ depends only on its double coset $K U_f K$ and equals the length of a
time-optimal trajectory — a **sub-Riemannian** (or right-invariant Finsler) geodesic — connecting $I$ to $U_f$ on the
coset space $SU(2^n)/K$ [@khaneja2001timeoptimal; @khaneja2002subriemannian; @nielsen2006optimal]. More generally, when
local controls also have finite amplitude bounds (or arbitrary $k$-body generators carry finite costs), one seeks
minimal-time geodesics on $SU(2^n)$ itself under the quantum brachistochrone or Nielsen penalty metric
[@nielsen2006geometry; @carlini2006brachistochrone; @carlini2007unitary].

**Question.** For $n \ge 3$ qubits and a fixed coupling graph $H_d$, can one determine — analytically or in a tractable
exact characterization — the minimum synthesis time $T^*(U_f)$, the optimal control law (including the cut locus and
conjugate points), and the exact optimal decomposition for general $n$-qubit gates such as Toffoli, Fredkin, or
arbitrary elements of $SU(2^n)$ [@khaneja2002subriemannian; @nielsen2006optimal]?

## Why it matters

[[gate-synthesis|Gate synthesis]] and [[pulse-level-compilation|pulse-level compilation]] usually compile multi-qubit
operations (such as three-qubit Toffoli/CCZ gates or small algorithmic blocks) into sequential two-qubit CNOT or CZ
gates. Yet sequential decompositions leave substantial speed on the table whenever hardware couplings act
simultaneously, wasting coherence time. Exact minimum times $T^*(U_f)$ serve as the ultimate benchmark for numerical
pulse optimizers like GRAPE and for gate-set synthesis, and — through Nielsen's geometric framework — connect
[[geometric-control|geometric quantum control]] directly to quantum circuit complexity [@nielsen2006geometry;
@nielsen2006optimal].

## Known results

**Two qubits ($n = 2$) are completely solved.** Khaneja, Brockett, and Glaser used the Cartan decomposition
$\mathfrak{su}(4) = \mathfrak{k} \oplus \mathfrak{p}$ with $\mathfrak{k} = \mathfrak{su}(2) \oplus \mathfrak{su}(2)$
and the maximal Abelian subalgebra $\mathfrak{a} = \mathrm{span}\{i\sigma_x\sigma_x, i\sigma_y\sigma_y, i\sigma_z\sigma_z\}$
to prove that the minimum time to synthesize any $U_f \in SU(4)$ (up to local gates) reduces to a simple geometric
optimization over the convex hull of the Weyl-group orbit of $H_d$ in the Weyl chamber [@khaneja2001timeoptimal].

**Specific three-qubit gates and linear chains.** Extending the $n = 2$ construction fails immediately at $n = 3$
because $SU(8) / SU(2)^{\otimes 3}$ is *not* a Riemannian symmetric space: $[\mathfrak{p}, \mathfrak{p}] \not\subset
\mathfrak{k}$, so two-body commutators generate three-body interactions and the Weyl-chamber reduction breaks down
[@khaneja2002subriemannian]. For a linear three-spin chain $1 - 2 - 3$ with Ising coupling
$J(\sigma_z^{(1)}\sigma_z^{(2)} + \sigma_z^{(2)}\sigma_z^{(3)})$, Khaneja et al. solved selected special tasks — such
as coherence transfer between the indirectly coupled end spins $1$ and $3$ and synthesizing an effective two-qubit
coupling $e^{-i \theta \sigma_z^{(1)}\sigma_z^{(3)}}$ — by reducing the problem to a sub-Riemannian metric on a
three-dimensional quotient and solving the resulting geodesic equations [@khaneja2002subriemannian; @khaneja2007metric].

**Nielsen's geometry and the quantum brachistochrone.** Nielsen et al. showed that minimizing a right-invariant
Riemannian metric on $SU(2^n)$ that heavily penalizes interactions outside the available two-body couplings gives a
tight lower bound on circuit complexity, turning multi-qubit gate synthesis into a geodesic boundary-value problem
[@nielsen2006geometry; @nielsen2006optimal]. Carlini et al. formulated the analogous variational **quantum
brachistochrone** equations for time-optimal pure-state transfer [@carlini2006brachistochrone] and unitary gate
generation [@carlini2007unitary] under isotropic and restricted Hamiltonian constraints. In parallel, platform-specific
numerical PMP/optimal control has computed tight candidate time-optimal gates for $n = 2$ and $n = 3$ (e.g., Rydberg CZ
and $\mathrm{C}_2\mathrm{Z}$ gates in the blockade regime [@jandura2022timeoptimal]), dramatically shortening gates
compared to standard sequences, though global optimality proofs for general $U_f$ remain elusive.

**What remains open.** Even for $n = 3$ qubits on a chain, the exact minimum time $T^*(U_f)$ is not known in closed form
for general $U_f \in SU(8)$ (including arbitrary three-qubit diagonal or controlled gates under general coupling
ratios), nor is the full cut locus (where Pontryagin extremals cease to be globally minimizing) classified. For general
$n$, solving the two-point geodesic boundary-value problem is complicated by non-integrability, conjugate points,
abnormal extremals, and the exponential dimension $4^n - 1$ of $SU(2^n)$ [@nielsen2006optimal].

## Status

**Partial progress.** The $n = 2$ case is solved completely via Cartan decomposition [@khaneja2001timeoptimal;
@khaneja2002subriemannian], exact solutions exist for selected three-qubit state transfers and indirect couplings
[@khaneja2007metric], and geometric frameworks plus high-precision numerical extremals cover specific gates
[@nielsen2006optimal; @jandura2022timeoptimal]. Exact closed-form minimum times and certified globally optimal
trajectories for general multi-qubit ($n \ge 3$) unitaries remain open.
