---
title: Generic pure states as unique steady states of quasi-local dissipative dynamics
question: >-
  For a multipartite quantum system with a fixed quasi-local neighborhood structure $\mathcal{N}$ (such as a tripartite
  chain $d_a \times d_b \times d_c$ with $d_b > 2$ or an $N$-body lattice), for which local dimensions is a Haar-random
  pure state generically stabilizable as the unique attractive steady state of a quasi-local Lindblad master equation?
status: partial
topics: [reservoir-engineering, open-system-control, state-preparation]
posed_by:
  - key: karuvade2018generic
    where: Conjecture 3.11 and Section 6 (Conclusion, J. Phys. A 51, 145304). Having completely settled generic
      dissipative quasi-local stabilizability (DQLS) for tripartite systems with $d_b = 2$ and proved a fixed-range
      no-go theorem for large $N$, explicitly conjectures the exact dimension threshold for $d_b > 2$ and leaves open
      general $N > 3$ zero–one laws and generic mixed-state stabilizability.
added: 2026-12-03
updated: 2026-12-03
review: draft
---

## Statement

Consider a multipartite quantum system on a finite tensor-product Hilbert space
$\mathcal{H} = \bigotimes_{k=1}^{N} \mathcal{H}_k$ with local dimensions $d_k = \dim \mathcal{H}_k$, equipped with a
**quasi-local (QL) neighborhood structure** $\mathcal{N} = \{\mathcal{N}_j\}_{j=1}^{M}$, where each neighborhood
$\mathcal{N}_j \subset \{1, \dots, N\}$ is a subset of subsystems on which dissipative jump operators and Hamiltonian
terms may act non-trivially.

In [[reservoir-engineering|reservoir engineering]], a pure state $|\psi\rangle \in \mathcal{H}$ is **dissipatively
quasi-locally stabilizable (DQLS)** with respect to $\mathcal{N}$ if there exists a time-independent, purely
dissipative (zero standard-form Hamiltonian, $\bar{H} \equiv 0$) Markovian [[open-system-control|Lindblad generator]]
$\mathcal{L} = \sum_j \mathcal{L}_j$, with each $\mathcal{L}_j$ acting only on $\mathcal{N}_j$, such that
$\rho_\infty = |\psi\rangle\langle\psi|$ is the unique globally attractive steady state:
$\lim_{t\to\infty} e^{t\mathcal{L}}(\rho) = |\psi\rangle\langle\psi|$ for all initial density matrices $\rho$
[@ticozzi2008markovian; @ticozzi2012stabilizing].

Ticozzi and Viola proved that a pure state $|\psi\rangle$ is DQLS with respect to $\mathcal{N}$ if and only if
$|\psi\rangle$ is the unique state in the intersection of its local support subspaces — equivalently, the unique
ground state of a frustration-free QL parent Hamiltonian [@ticozzi2012stabilizing]:

$$\bigcap_{j=1}^{M} \overline{\Sigma}_{\mathcal{N}_j}(|\psi\rangle) = \mathrm{span}\{|\psi\rangle\}, \qquad
\overline{\Sigma}_{\mathcal{N}_j}(|\psi\rangle) := \mathrm{supp}\!\big(\mathrm{Tr}_{\overline{\mathcal{N}}_j}|\psi\rangle\langle\psi|\big) \otimes \mathcal{H}_{\overline{\mathcal{N}}_j}.$$

For the fundamental **tripartite linear chain** $\mathcal{H}_a \otimes \mathcal{H}_b \otimes \mathcal{H}_c$
($2 \le d_a \le d_c$) with two overlapping two-body neighborhoods $\mathcal{N}_{\mathrm{tri}} = \{\{a,b\}, \{b,c\}\}$,
Karuvade et al. posed the following sharp threshold problem [@karuvade2018generic]:

**Question (Karuvade–Johnson–Ticozzi–Viola Conjecture 3.11 & extensions).**

1. For a tripartite system $d_a \times d_b \times d_c$ ($2 \le d_a \le d_c$) with $d_b > 2$, is a Haar-random
   (generic) pure state DQLS with respect to $\mathcal{N}_{\mathrm{tri}}$ if and only if
   $d_a^2 + d_c^2 - d_a d_b d_c \le 1$ — equivalently,
   $d_c \le \tfrac{1}{2}\big(d_a d_b + \sqrt{d_a^2(d_b^2 - 4) + 4}\big)$ (which implies $d_c < d_a d_b$) — and, when
   $d_a^2 + d_c^2 - d_a d_b d_c > 1$, does that parameter-counting excess govern the generic dimension of the DQLS
   subspace [@karuvade2018generic]?
2. For general $N > 3$ multipartite graphs $\mathcal{N}$, what are the exact neighborhood-size and local-dimension
   thresholds governing the zero–one law for generic pure-state — and generic mixed-state — quasi-local dissipative
   stabilizability [@karuvade2018generic]?

## Why it matters

[[state-preparation|Dissipative state preparation]] via [[reservoir-engineering|reservoir engineering]] stabilizes
entangled target states passively against noise without requiring active measurement feedback or carefully timed
initial states. In physical hardware, however, engineered dissipation can act only on small local neighborhoods (such as
nearest-neighbor pairs). Determining whether a typical entangled state — rather than only special stabilizer, Dicke, or
matrix-product states — can be uniquely stabilized by quasi-local Lindbladians sets the fundamental geometric limits
of dissipative quantum control [@ticozzi2012stabilizing; @karuvade2018generic].

## Known results

**Exact algebraic criterion and constructive stabilization.** Ticozzi and Viola established the general invariance and
attractivity theory for Markovian subsystems [@ticozzi2008markovian; @ticozzi2010stabilizing], and proved the
necessary and sufficient subspace-intersection condition for pure-state DQLS — showing that DQLS coincides with being
the unique ground state of a frustration-free QL parent Hamiltonian [@ticozzi2012stabilizing]. Johnson, Ticozzi, and
Viola further showed when quasi-local dissipative quantum circuits achieve exact stabilization in finite time
[@johnson2017exact].

**Complete tripartite solution for $d_b = 2$ and $N$-partite no-go theorem.** Because the subspace intersection
condition is algebraic, generic pure states obey a zero–one law: for fixed $(d_1, \dots, d_N)$ and $\mathcal{N}$,
either almost every pure state is DQLS or almost none is [@karuvade2018generic]. Karuvade, Johnson, Ticozzi, and
Viola completely resolved the tripartite chain $\mathcal{N}_{\mathrm{tri}}$ whenever the middle subsystem is a qubit
($d_b = 2$), proving (for nontrivial subsystems $2 \le d_a \le d_c$) that generic pure states are DQLS if and only if
$d_c = d_a + 1$ — i.e., exclusively for dimensions $d \times 2 \times (d + 1)$ (Theorem 3.7; when $d_c = d_a = d$ the
generic DQLS subspace has dimension $d > 1$, and when $d_c \ge d_a + 2$ it has dimension $(d_c - d_a)^2 \ge 4$) — and
proved a sweeping **$N$-partite fixed-range no-go theorem** (Theorem 4.1): for $N$-body systems with fixed-size
neighborhoods, almost no pure state is DQLS once $N$ exceeds an explicit bound [@karuvade2018generic]. For $d_b > 2$
on the tripartite chain, numerical and algebraic evidence motivated Conjecture 3.11, but a proof remained out of reach
[@karuvade2018generic].

**Separation between unique determination (UDA) and quasi-local stabilization (DQLS / UGS).** A closely related
question asked whether every pure state uniquely determined among all states by its reduced density matrices on
$\mathcal{N}$ (UDA) is automatically DQLS (equivalently, a unique ground state of a frustration-free QL Hamiltonian,
UGS). Karuvade et al. settled that sub-question in the negative by constructing an explicit 6-qubit pure state that is
uniquely determined by its 3-body marginals yet is *not* the unique ground state of any frustration-free 3-local
Hamiltonian — and therefore cannot be stabilized by 3-local Markovian dissipation [@karuvade2019uniquely].

## Status

**Partial progress.** The algebraic DQLS criterion [@ticozzi2012stabilizing], the tripartite $d_b = 2$ case, the
asymptotic $N$-partite fixed-range no-go theorem [@karuvade2018generic], and the strict separation between UDA and DQLS
[@karuvade2019uniquely] are proved. Conjecture 3.11 for tripartite systems with $d_b > 2$, exact generic DQLS
thresholds for $N > 3$ overlapping neighborhoods, and generic mixed-state quasi-local stabilizability remain open
[@karuvade2018generic].
